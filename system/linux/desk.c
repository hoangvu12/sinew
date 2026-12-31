#include "desk.h"
#include <errno.h>
#include <poll.h>
#include <stdatomic.h>
#include <sys/eventfd.h>
#include <time.h>
#include <unistd.h>

typedef float DisplayPlace __attribute__((vector_size(16)));
typedef struct {
    DisplayPlace frame, visible, safe_insets;
    float left_of_notch, right_of_notch, scale;
    uint32_t flags;
} Display;
typedef struct {
    uint32_t kind, mods;
    int32_t a, b;
    uint64_t at_ns;
} WindowEvent;

enum { TICK = 1, RESIZE = 2, MOVE = 3, TEXT = 8, QUIT = 10 };
enum { HELD_EVENTS = 64, SEEKING_MS = 100, WAITING_MS = 500, PICTURE_SECONDS = 3, PORTAL_SECONDS = 25 };

void blood_linux_wake_ui(void);
uint64_t blood_ui_poll(uint64_t host, uint64_t wait_ms, WindowEvent *events, uint64_t room);
uint64_t blood_ui_post_event(uint64_t host, uint64_t kind, uint64_t mods, int64_t a, int64_t b);
uint64_t blood_ui_window_display(uint64_t host, Display *display, uint64_t room);

Desk desk = { .lock = PTHREAD_MUTEX_INITIALIZER, .picture_came = PTHREAD_COND_INITIALIZER, .scale = 1.0f };

static pthread_once_t once = PTHREAD_ONCE_INIT;
static int bell = -1;

void bytes_add(Bytes *bytes, const void *more, size_t size) {
    char *longer = size > 0 ? realloc(bytes->bytes, bytes->size + size) : NULL;
    if (!longer) return;
    memcpy(longer + bytes->size, more, size);
    bytes->bytes = longer;
    bytes->size += size;
}

void bytes_free(Bytes *bytes) {
    free(bytes->bytes);
    *bytes = (Bytes){ 0 };
}

static int hex(char digit) {
    if (digit >= '0' && digit <= '9') return digit - '0';
    if (digit >= 'a' && digit <= 'f') return digit - 'a' + 10;
    return digit >= 'A' && digit <= 'F' ? digit - 'A' + 10 : -1;
}

void paths_add(Bytes *paths, const char *uri, size_t size) {
    static const char scheme[] = "file://";
    size_t skipped = sizeof scheme - 1;
    if (size <= skipped || strncmp(uri, scheme, skipped) != 0) return;
    const char *from = memchr(uri + skipped, '/', size - skipped);
    if (!from) return;
    const char *end = uri + size;
    char *path = malloc((size_t)(end - from) + 1);
    if (!path) return;
    size_t length = 0;
    while (from < end) {
        bool is_code = *from == '%' && end - from > 2 && hex(from[1]) >= 0 && hex(from[2]) >= 0;
        path[length++] = is_code ? (char)(hex(from[1]) * 16 + hex(from[2])) : *from;
        from += is_code ? 3 : 1;
    }
    path[length] = '\0';
    if (strlen(path) == length) bytes_add(paths, path, length + 1);
    free(path);
}

Bytes paths_of(Bytes uris) {
    Bytes paths = { 0 };
    size_t start = 0;
    for (size_t at = 0; at <= uris.size; at++) {
        if (at < uris.size && uris.bytes[at] != '\r' && uris.bytes[at] != '\n' && uris.bytes[at] != '\0') continue;
        paths_add(&paths, uris.bytes + start, at - start);
        start = at + 1;
    }
    return paths;
}

void desk_changed(void) { blood_linux_wake_ui(); }

bool takes_drop_at(float x, float y) {
    bool takes = false;
    for (size_t i = 0; i < desk.zone_count; i++) {
        Zone zone = desk.zones[i];
        if (x >= zone.x && y >= zone.y && x < zone.x + zone.w && y < zone.y + zone.h) takes = zone.takes != 0.0f;
    }
    return takes;
}

void desk_answer(uint32_t kinds, uint32_t answers) {
    pthread_mutex_lock(&desk.lock);
    uint32_t next = (desk.answers & ~kinds) | answers;
    bool has_changed = next != desk.answers;
    desk.answers = next;
    pthread_mutex_unlock(&desk.lock);
    if (has_changed) desk_changed();
}

static uint32_t offered;

static bool fetch(CopiedKind kind) { return wayland_fd() >= 0 ? wayland_fetch(kind) : x11_fetch(kind); }

static void publish_copied(uint32_t copied, Bytes paths) {
    pthread_mutex_lock(&desk.lock);
    bytes_free(&desk.copied_paths);
    desk.copied = copied;
    desk.copied_paths = paths;
    pthread_mutex_unlock(&desk.lock);
    desk_changed();
}

static void end_picture(Bytes bytes) {
    pthread_mutex_lock(&desk.lock);
    bytes_free(&desk.picture);
    desk.picture = bytes;
    desk.wants_picture = false;
    pthread_cond_broadcast(&desk.picture_came);
    pthread_mutex_unlock(&desk.lock);
}

void clipboard_offers(uint32_t offers) {
    offered = offers;
    publish_copied(offers & ~(uint32_t)OFFERS_PATHS, (Bytes){ 0 });
    if (offers & OFFERS_PATHS) fetch(COPIED_PATHS);
}

void clipboard_got(CopiedKind kind, Bytes bytes) {
    if (kind == COPIED_PICTURE) {
        end_picture(bytes);
        return;
    }
    Bytes paths = paths_of(bytes);
    bytes_free(&bytes);
    if (paths.size > 0) publish_copied(offered, paths);
}

static void serve_picture(void) {
    static bool is_fetching;
    pthread_mutex_lock(&desk.lock);
    bool is_wanted = desk.wants_picture;
    pthread_mutex_unlock(&desk.lock);
    if (is_wanted && !is_fetching && !fetch(COPIED_PICTURE)) end_picture((Bytes){ 0 });
    is_fetching = is_wanted;
}

static void follow_files(void) {
    static bool is_following;
    pthread_mutex_lock(&desk.lock);
    bool is_wanted = desk.wants_files;
    pthread_mutex_unlock(&desk.lock);
    if (is_wanted && !is_following) {
        bool is_on_wayland = wayland_start();
        if (wayland_fd() < 0) x11_start(!is_on_wayland);
    }
    is_following = is_wanted;
}

static void *work(void *unused) {
    (void)unused;
    int pointers = pointers_start();
    portal_start();
    for (;;) {
        follow_files();
        serve_picture();
        portal_turn();
        wayland_turn();
        drop_turn();
        x11_turn();
        struct pollfd watched[] = {
            { .fd = bell, .events = POLLIN }, { .fd = pointers, .events = POLLIN }, { .fd = portal_fd(), .events = POLLIN },
            { .fd = wayland_fd(), .events = POLLIN }, { .fd = wayland_pipe(), .events = POLLIN }, { .fd = drop_pipe(), .events = POLLIN },
            { .fd = x11_fd(), .events = POLLIN },
        };
        if (poll(watched, sizeof watched / sizeof *watched, x11_is_seeking() ? SEEKING_MS : -1) < 0 && errno != EINTR) return NULL;
        uint64_t rings;
        if (watched[0].revents) (void)!read(bell, &rings, sizeof rings);
        if (watched[1].revents) pointers_turn(pointers);
    }
}

static void start(void) {
    bell = eventfd(0, EFD_CLOEXEC | EFD_NONBLOCK);
    pthread_t worker;
    if (bell >= 0 && pthread_create(&worker, NULL, work, NULL) == 0) pthread_detach(worker);
}

void desk_ring(void) {
    pthread_once(&once, start);
    uint64_t one = 1;
    (void)!write(bell, &one, sizeof one);
}

uint32_t sinew_linux_answers(void) {
    pthread_once(&once, start);
    pthread_mutex_lock(&desk.lock);
    uint32_t answers = desk.answers;
    pthread_mutex_unlock(&desk.lock);
    return answers;
}

static uint64_t hand_over(Bytes *bytes, uint8_t *out, uint64_t room) {
    pthread_mutex_lock(&desk.lock);
    uint64_t size = bytes->size;
    if (size > 0 && room >= size) memcpy(out, bytes->bytes, size);
    pthread_mutex_unlock(&desk.lock);
    return size;
}

uint32_t sinew_linux_copied(void) {
    pthread_mutex_lock(&desk.lock);
    bool is_new = !desk.wants_files;
    desk.wants_files = true;
    uint32_t copied = desk.copied;
    pthread_mutex_unlock(&desk.lock);
    if (is_new) desk_ring();
    return copied;
}

uint64_t sinew_linux_copied_paths(uint8_t *out, uint64_t room) { return hand_over(&desk.copied_paths, out, room); }

uint64_t sinew_linux_copied_picture(uint8_t *out, uint64_t room) {
    if (room == 0) {
        struct timespec until;
        clock_gettime(CLOCK_REALTIME, &until);
        until.tv_sec += PICTURE_SECONDS;
        pthread_mutex_lock(&desk.lock);
        bytes_free(&desk.picture);
        desk.wants_picture = true;
        desk_ring();
        while (desk.wants_picture && pthread_cond_timedwait(&desk.picture_came, &desk.lock, &until) == 0) {}
        desk.wants_picture = false;
        pthread_mutex_unlock(&desk.lock);
    }
    return hand_over(&desk.picture, out, room);
}

uint32_t sinew_linux_file_drag(uint64_t host, const float *sides, uint64_t count, float *place, uint32_t *turn) {
    static uint32_t scaled_turn;
    static uint64_t scaled_host;
    pthread_mutex_lock(&desk.lock);
    uint32_t told = desk.drag;
    bool is_new = count > 0 && desk.host != host;
    if (count > 0) desk.host = host;
    desk.zone_count = count / 5 < MOST_ZONES ? (size_t)(count / 5) : MOST_ZONES;
    memcpy(desk.zones, sides, desk.zone_count * sizeof(Zone));
    place[0] = desk.x;
    place[1] = desk.y;
    *turn = desk.turn;
    if (told == DROPPED) desk.drag = NO_DRAG;
    pthread_mutex_unlock(&desk.lock);
    if (count > 0 && (scaled_host != host || scaled_turn != *turn)) {
        Display display = { 0 };
        if (blood_ui_window_display(host, &display, 1) && display.scale > 0.0f) {
            pthread_mutex_lock(&desk.lock);
            desk.scale = display.scale;
            pthread_mutex_unlock(&desk.lock);
        }
        scaled_host = host;
        scaled_turn = *turn;
    }
    if (is_new) desk_ring();
    return told;
}

uint64_t sinew_linux_file_drag_paths(uint8_t *out, uint64_t room) { return hand_over(&desk.dragged_paths, out, room); }

static bool is_input(uint32_t kind) { return kind == TICK || (kind >= MOVE && kind <= TEXT); }

static Choosing choosing_now(void) {
    pthread_mutex_lock(&desk.lock);
    Choosing now = desk.choosing;
    pthread_mutex_unlock(&desk.lock);
    return now;
}

static void give_up(void) {
    pthread_mutex_lock(&desk.lock);
    desk.choosing = GIVEN_UP;
    pthread_mutex_unlock(&desk.lock);
    desk_ring();
}

uint64_t sinew_linux_choose(const uint8_t *filter, uint64_t filter_size, uint32_t takes_many, uint32_t takes_folder) {
    WindowEvent events[HELD_EVENTS], held[HELD_EVENTS];
    size_t held_count = 0;
    pthread_mutex_lock(&desk.lock);
    bytes_free(&desk.chosen_paths);
    desk.filter = (const char *)filter;
    desk.filter_size = filter_size;
    desk.takes_many = takes_many != 0;
    desk.takes_folder = takes_folder != 0;
    desk.choosing = ASKED;
    uint64_t host = desk.host;
    pthread_mutex_unlock(&desk.lock);
    desk_ring();
    time_t asked_at = time(NULL);
    for (Choosing now = ASKED; now == ASKED || now == OPENED; now = choosing_now()) {
        uint64_t count = blood_ui_poll(host, WAITING_MS, events, HELD_EVENTS);
        bool is_leaving = now == ASKED && time(NULL) - asked_at > PORTAL_SECONDS;
        for (uint64_t i = 0; i < count; i++) {
            if (is_input(events[i].kind)) continue;
            if (events[i].kind == QUIT) is_leaving = true;
            if (events[i].kind == RESIZE && held_count > 0 && held[held_count - 1].kind == RESIZE) held_count--;
            if (held_count < HELD_EVENTS) held[held_count++] = events[i];
        }
        if (is_leaving) {
            give_up();
            break;
        }
    }
    for (size_t i = 0; i < held_count; i++) blood_ui_post_event(host, held[i].kind, held[i].mods, held[i].a, held[i].b);
    return hand_over(&desk.chosen_paths, NULL, 0);
}

uint64_t sinew_linux_chosen_paths(uint8_t *out, uint64_t room) { return hand_over(&desk.chosen_paths, out, room); }
