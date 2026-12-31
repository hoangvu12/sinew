#include "desk.h"

#if SINEW_HAS_WINDOWS
#include <errno.h>
#include <fcntl.h>
#include <unistd.h>
#include <wayland-client.h>

enum { GET_DEVICE = 1, RECEIVE = 0, DESTROY_OFFER = 1 };

typedef struct { struct wl_proxy *proxy; uint32_t offers; } Offer;

static const struct wl_interface offer_kinds[2], device_kinds[2], source_kinds[2];
static const struct wl_interface *no_types[2];

#define PROTOCOL(at, prefix) \
    static const struct wl_interface *prefix##_source_type[] = { &source_kinds[at] }; \
    static const struct wl_interface *prefix##_offer_type[] = { &offer_kinds[at] }; \
    static const struct wl_interface *prefix##_device_types[] = { &device_kinds[at], &wl_seat_interface }; \
    static const struct wl_message prefix##_offer_requests[] = { { "receive", "sh", no_types }, { "destroy", "", no_types } }; \
    static const struct wl_message prefix##_offer_events[] = { { "offer", "s", no_types } }; \
    static const struct wl_message prefix##_device_requests[] = { \
        { "set_selection", "?o", prefix##_source_type }, { "destroy", "", no_types } }; \
    static const struct wl_message prefix##_device_events[] = { \
        { "data_offer", "n", prefix##_offer_type }, { "selection", "?o", prefix##_offer_type }, { "finished", "", no_types }, \
        { "primary_selection", "?o", prefix##_offer_type } }; \
    static const struct wl_message prefix##_manager_requests[] = { \
        { "create_data_source", "n", prefix##_source_type }, { "get_data_device", "no", prefix##_device_types }, { "destroy", "", no_types } };

#define OFFER(prefix) { #prefix "_control_offer_v1", 1, 2, prefix##_offer_requests, 1, prefix##_offer_events }
#define DEVICE(prefix) { #prefix "_control_device_v1", 1, 2, prefix##_device_requests, 4, prefix##_device_events }
#define SOURCE(prefix) { #prefix "_control_source_v1", 1, 0, NULL, 0, NULL }
#define MANAGER(prefix) { #prefix "_control_manager_v1", 1, 3, prefix##_manager_requests, 0, NULL }

PROTOCOL(0, ext_data)
PROTOCOL(1, zwlr_data)
static const struct wl_interface offer_kinds[2] = { OFFER(ext_data), OFFER(zwlr_data) };
static const struct wl_interface device_kinds[2] = { DEVICE(ext_data), DEVICE(zwlr_data) };
static const struct wl_interface source_kinds[2] = { SOURCE(ext_data), SOURCE(zwlr_data) };
static const struct wl_interface manager_kinds[2] = { MANAGER(ext_data), MANAGER(zwlr_data) };

static struct wl_display *display;
static struct wl_seat *seat;
static struct wl_proxy *managers[2];
static Offer *copied;
static int pipe_end = -1;
static CopiedKind piped_kind;
static Bytes piped;

static void on_type(void *data, struct wl_proxy *proxy, const char *type) {
    (void)proxy;
    Offer *offer = data;
    if (strcmp(type, "text/uri-list") == 0) offer->offers |= OFFERS_PATHS;
    if (strcmp(type, "image/png") == 0) offer->offers |= OFFERS_PICTURE;
    if (strncmp(type, "text/plain", 10) == 0 || strcmp(type, "UTF8_STRING") == 0) offer->offers |= OFFERS_TEXT;
}

static void (*const offer_listener[])(void) = { (void (*)(void))on_type };

static void on_offer(void *data, struct wl_proxy *device, struct wl_proxy *proxy) {
    (void)data; (void)device;
    Offer *offer = calloc(1, sizeof *offer);
    if (!offer) return;
    offer->proxy = proxy;
    wl_proxy_add_listener(proxy, (void (**)(void))offer_listener, offer);
}

static void drop_offer(Offer *offer) {
    if (!offer) return;
    wl_proxy_marshal_flags(offer->proxy, DESTROY_OFFER, NULL, 1, WL_MARSHAL_FLAG_DESTROY);
    free(offer);
}

static void close_pipe(void) {
    if (pipe_end >= 0) close(pipe_end);
    pipe_end = -1;
    bytes_free(&piped);
}

static void on_selection(void *data, struct wl_proxy *device, struct wl_proxy *proxy) {
    (void)data; (void)device;
    drop_offer(copied);
    close_pipe();
    copied = proxy ? wl_proxy_get_user_data(proxy) : NULL;
    clipboard_offers(copied ? copied->offers : 0);
}

static void on_finished(void *data, struct wl_proxy *device) { (void)data; (void)device; }

static void on_primary(void *data, struct wl_proxy *device, struct wl_proxy *proxy) {
    (void)data; (void)device;
    if (proxy) drop_offer(wl_proxy_get_user_data(proxy));
}

static void (*const device_listener[])(void) = {
    (void (*)(void))on_offer, (void (*)(void))on_selection, (void (*)(void))on_finished, (void (*)(void))on_primary,
};

static void on_global(void *data, struct wl_registry *registry, uint32_t name, const char *kind, uint32_t version) {
    (void)data; (void)version;
    if (!seat && strcmp(kind, wl_seat_interface.name) == 0) seat = wl_registry_bind(registry, name, &wl_seat_interface, 1);
    for (int i = 0; i < 2; i++) {
        if (strcmp(kind, manager_kinds[i].name) == 0) managers[i] = wl_registry_bind(registry, name, &manager_kinds[i], 1);
    }
}

static void on_global_gone(void *data, struct wl_registry *registry, uint32_t name) { (void)data; (void)registry; (void)name; }

static const struct wl_registry_listener registry_listener = { on_global, on_global_gone };

static void leave(void) {
    close_pipe();
    wl_display_disconnect(display);
    display = NULL;
}

bool wayland_start(void) {
    const char *name = getenv("WAYLAND_DISPLAY");
    display = name && *name ? wl_display_connect(NULL) : NULL;
    if (!display) return false;
    wl_registry_add_listener(wl_display_get_registry(display), &registry_listener, NULL);
    wl_display_roundtrip(display);
    int kind = managers[0] ? 0 : 1;
    if (!seat || !managers[kind]) {
        leave();
        return true;
    }
    struct wl_proxy *device = wl_proxy_marshal_flags(managers[kind], GET_DEVICE, &device_kinds[kind], 1, 0, NULL, seat);
    wl_proxy_add_listener(device, (void (**)(void))device_listener, NULL);
    return true;
}

int wayland_fd(void) { return display ? wl_display_get_fd(display) : -1; }
int wayland_pipe(void) { return pipe_end; }

bool wayland_fetch(CopiedKind kind) {
    int ends[2];
    if (!display || !copied || pipe2(ends, O_CLOEXEC) != 0) return false;
    fcntl(ends[0], F_SETFL, O_NONBLOCK);
    close_pipe();
    wl_proxy_marshal_flags(copied->proxy, RECEIVE, NULL, 1, 0, kind == COPIED_PICTURE ? "image/png" : "text/uri-list", ends[1]);
    wl_display_flush(display);
    close(ends[1]);
    pipe_end = ends[0];
    piped_kind = kind;
    return true;
}

static void read_pipe(void) {
    char part[65536];
    ssize_t size = -1;
    while (pipe_end >= 0 && (size = read(pipe_end, part, sizeof part)) > 0) bytes_add(&piped, part, (size_t)size);
    if (pipe_end < 0 || (size < 0 && (errno == EAGAIN || errno == EINTR))) return;
    Bytes whole = piped;
    piped = (Bytes){ 0 };
    close_pipe();
    clipboard_got(piped_kind, whole);
}

void wayland_turn(void) {
    if (!display) return;
    read_pipe();
    while (wl_display_prepare_read(display) != 0) wl_display_dispatch_pending(display);
    wl_display_flush(display);
    bool is_lost = wl_display_read_events(display) < 0 && errno != EAGAIN;
    if (is_lost || wl_display_dispatch_pending(display) < 0) {
        leave();
        return;
    }
    wl_display_flush(display);
}
#else
bool wayland_start(void) { return false; }
int wayland_fd(void) { return -1; }
int wayland_pipe(void) { return -1; }
void wayland_turn(void) {}
bool wayland_fetch(CopiedKind kind) { (void)kind; return false; }
#endif
