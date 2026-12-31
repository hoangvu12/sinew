// https://github.com/anomalyco/blood/issues/12239
#include "desk.h"

#if SINEW_HAS_WINDOWS
#include <dlfcn.h>
#include <errno.h>
#include <fcntl.h>
#include <unistd.h>
#include <wayland-client.h>

enum { NEEDS_FINISH = 3 };

typedef struct wl_data_device Device;
typedef struct wl_data_offer Offer;
typedef void (*Handler)(void);

float blood_ui_ui_scale(uint64_t host);

static const char files[] = "text/uri-list";
static const struct wl_data_device_listener *blood_device;
static const struct wl_data_offer_listener *blood_offer;

static Offer *announced, *dragged;
static bool has_files, is_accepted;
static uint32_t entered;

static struct { int handed; uint32_t number; bool has_paths, is_dropped; } drag = { .handed = -1 };
static int pipe_end = -1;
static uint32_t pipe_number;
static Bytes piped;

static void on_type(void *data, Offer *offer, const char *type) {
    if (offer == announced && strcmp(type, files) == 0) has_files = true;
    blood_offer->offer(data, offer, type);
}

static const struct wl_data_offer_listener offer_listener = { .offer = on_type };

static void on_offer(void *data, Device *device, Offer *offer) {
    announced = offer;
    has_files = false;
    blood_device->data_offer(data, device, offer);
}

static void move_to(wl_fixed_t x, wl_fixed_t y) {
    pthread_mutex_lock(&desk.lock);
    float scale = blood_ui_ui_scale(desk.host);
    desk.x = (float)wl_fixed_to_double(x) / scale;
    desk.y = (float)wl_fixed_to_double(y) / scale;
    is_accepted = takes_drop_at(desk.x, desk.y);
    bool is_shown = drag.has_paths;
    pthread_mutex_unlock(&desk.lock);
    wl_data_offer_accept(dragged, entered, is_accepted ? files : NULL);
    if (is_shown) desk_changed();
}

static void ask_paths(void) {
    int ends[2];
    if (pipe2(ends, O_CLOEXEC) != 0) return;
    fcntl(ends[0], F_SETFL, O_NONBLOCK);
    wl_data_offer_receive(dragged, files, ends[1]);
    close(ends[1]);
    pthread_mutex_lock(&desk.lock);
    if (drag.handed >= 0) close(drag.handed);
    drag.handed = ends[0];
    drag.number++;
    drag.has_paths = drag.is_dropped = false;
    pthread_mutex_unlock(&desk.lock);
    desk_ring();
}

static void end_drag(bool is_taken) {
    pthread_mutex_lock(&desk.lock);
    drag.is_dropped = is_taken;
    if (drag.has_paths) desk.drag = is_taken ? DROPPED : NO_DRAG;
    if (!is_taken || drag.has_paths) drag.number++;
    pthread_mutex_unlock(&desk.lock);
    dragged = NULL;
    desk_changed();
}

static void on_enter(void *data, Device *device, uint32_t serial, struct wl_surface *surface, wl_fixed_t x, wl_fixed_t y, Offer *offer) {
    blood_device->enter(data, device, serial, surface, x, y, offer);
    dragged = offer && offer == announced && has_files && desk.host ? offer : NULL;
    if (!dragged) return;
    entered = serial;
    ask_paths();
    move_to(x, y);
}

static void on_motion(void *data, Device *device, uint32_t time, wl_fixed_t x, wl_fixed_t y) {
    blood_device->motion(data, device, time, x, y);
    if (dragged) move_to(x, y);
}

static void on_leave(void *data, Device *device) {
    if (dragged) end_drag(false);
    blood_device->leave(data, device);
}

static void on_drop(void *data, Device *device) {
    blood_device->drop(data, device);
    if (!dragged) return;
    end_drag(is_accepted);
    blood_device->leave(data, device);
}

static void on_selection(void *data, Device *device, Offer *offer) { blood_device->selection(data, device, offer); }

static const struct wl_data_device_listener device_listener = {
    .data_offer = on_offer, .enter = on_enter, .leave = on_leave, .motion = on_motion, .drop = on_drop, .selection = on_selection,
};

int drop_pipe(void) { return pipe_end; }

static void close_pipe(void) {
    if (pipe_end >= 0) close(pipe_end);
    pipe_end = -1;
}

static void take_paths(void) {
    Bytes paths = paths_of(piped);
    bytes_free(&piped);
    pthread_mutex_lock(&desk.lock);
    bool is_wanted = pipe_number == drag.number && paths.size > 0;
    if (is_wanted) {
        bytes_free(&desk.dragged_paths);
        desk.dragged_paths = paths;
        desk.turn++;
        desk.drag = drag.is_dropped ? DROPPED : DRAGGED_OVER;
        drag.has_paths = true;
    }
    pthread_mutex_unlock(&desk.lock);
    if (is_wanted) desk_changed(); else bytes_free(&paths);
}

void drop_turn(void) {
    pthread_mutex_lock(&desk.lock);
    if (drag.handed >= 0) {
        close_pipe();
        bytes_free(&piped);
        pipe_end = drag.handed;
        pipe_number = drag.number;
        drag.handed = -1;
    }
    pthread_mutex_unlock(&desk.lock);
    char part[65536];
    ssize_t size = -1;
    while (pipe_end >= 0 && (size = read(pipe_end, part, sizeof part)) > 0) bytes_add(&piped, part, (size_t)size);
    if (pipe_end < 0 || (size < 0 && (errno == EAGAIN || errno == EINTR))) return;
    close_pipe();
    take_paths();
}

__attribute__((visibility("hidden")))
int wl_proxy_add_listener(struct wl_proxy *proxy, Handler *listener, void *data) {
    static int (*add)(struct wl_proxy *, Handler *, void *);
    if (!add) add = (int (*)(struct wl_proxy *, Handler *, void *))dlsym(RTLD_NEXT, "wl_proxy_add_listener");
    const char *kind = wl_proxy_get_class(proxy);
    bool is_older = wl_proxy_get_version(proxy) < NEEDS_FINISH;
    if (is_older && strcmp(kind, wl_data_device_interface.name) == 0) {
        blood_device = (const struct wl_data_device_listener *)listener;
        return add(proxy, (Handler *)&device_listener, data);
    }
    if (is_older && blood_device && strcmp(kind, wl_data_offer_interface.name) == 0) {
        blood_offer = (const struct wl_data_offer_listener *)listener;
        return add(proxy, (Handler *)&offer_listener, data);
    }
    return add(proxy, listener, data);
}
#else
int drop_pipe(void) { return -1; }
void drop_turn(void) {}
#endif
