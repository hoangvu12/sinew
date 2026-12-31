#include "desk.h"

#if SINEW_HAS_WINDOWS
#include <unistd.h>
#include <xcb/xcb.h>
#include <xcb/xcbext.h>

enum { XDND_VERSION = 5, ACCEPTS = 1, WANTS_EVERY_MOVE = 2, HAS_MORE_TYPES = 1, MOST_TRIES = 50, WHOLE = 0x1fffffff };
enum { XFIXES_QUERY_VERSION = 0, XFIXES_SELECT_SELECTION = 2, EVERY_SELECTION_CHANGE = 7 };

#define ATOMS(X) \
    X(CLIPBOARD, "CLIPBOARD") X(TARGETS, "TARGETS") X(INCR, "INCR") X(URI_LIST, "text/uri-list") X(PNG, "image/png") \
    X(UTF8, "UTF8_STRING") X(PLAIN, "text/plain") X(PLAIN_UTF8, "text/plain;charset=utf-8") \
    X(PID, "_NET_WM_PID") X(CLIENTS, "_NET_CLIENT_LIST") \
    X(XDND_AWARE, "XdndAware") X(XDND_PROXY, "XdndProxy") X(XDND_TYPES, "XdndTypeList") X(XDND_SELECTION, "XdndSelection") \
    X(XDND_ENTER, "XdndEnter") X(XDND_POSITION, "XdndPosition") X(XDND_STATUS, "XdndStatus") X(XDND_LEAVE, "XdndLeave") \
    X(XDND_DROP, "XdndDrop") X(XDND_FINISHED, "XdndFinished") X(XDND_COPY, "XdndActionCopy") \
    X(TARGETS_HERE, "SINEW_TARGETS") X(PATHS_HERE, "SINEW_PATHS") X(PICTURE_HERE, "SINEW_PICTURE") X(DRAG_HERE, "SINEW_DRAG")

#define NAME(name, text) name,
#define WORD(name, text) text,
enum { ATOMS(NAME) ATOM_COUNT };
static const char *const words[] = { ATOMS(WORD) };

typedef struct {
    xcb_window_t source;
    bool has_files, has_asked, has_paths, is_dropped, is_accepted;
} Drag;
typedef struct { bool is_growing; Bytes bytes; } Incoming;

static xcb_connection_t *x11;
static xcb_atom_t atoms[ATOM_COUNT];
static xcb_window_t root, helper, window;
static xcb_extension_t xfixes = { "XFIXES", 0 };
static uint8_t selection_changed;
static bool may_seek;
static uint64_t sought_host;
static int tries_left;
static Drag drag;
static Incoming incoming[ATOM_COUNT];

static void intern_atoms(void) {
    xcb_intern_atom_cookie_t asked[ATOM_COUNT];
    for (int i = 0; i < ATOM_COUNT; i++) asked[i] = xcb_intern_atom(x11, 0, (uint16_t)strlen(words[i]), words[i]);
    for (int i = 0; i < ATOM_COUNT; i++) {
        xcb_intern_atom_reply_t *reply = xcb_intern_atom_reply(x11, asked[i], NULL);
        if (reply) atoms[i] = reply->atom;
        free(reply);
    }
}

static unsigned ask_xfixes(void *request, size_t size, uint8_t opcode, bool has_reply) {
    struct iovec parts[4] = { [2] = { request, size }, [3] = { NULL, 0 } };
    xcb_protocol_request_t protocol = { .count = 2, .ext = &xfixes, .opcode = opcode, .isvoid = !has_reply };
    return xcb_send_request(x11, has_reply ? XCB_REQUEST_CHECKED : 0, parts + 2, &protocol);
}

static void follow_clipboard(void) {
    const xcb_query_extension_reply_t *found = xcb_get_extension_data(x11, &xfixes);
    if (!found || !found->present) return;
    struct { uint32_t head, major, minor; } version = { .major = 5 };
    struct { uint32_t head, window, selection, changes; } select = { .window = helper, .selection = atoms[CLIPBOARD], .changes = EVERY_SELECTION_CHANGE };
    free(xcb_wait_for_reply(x11, ask_xfixes(&version, sizeof version, XFIXES_QUERY_VERSION, true), NULL));
    ask_xfixes(&select, sizeof select, XFIXES_SELECT_SELECTION, false);
    selection_changed = found->first_event;
}

static void ask_selection(int selection, int type, int property, xcb_timestamp_t time) {
    bytes_free(&incoming[property].bytes);
    incoming[property].is_growing = false;
    xcb_convert_selection(x11, helper, atoms[selection], atoms[type], atoms[property], time);
}

void x11_start(bool has_window) {
    x11 = xcb_connect(NULL, NULL);
    if (xcb_connection_has_error(x11)) {
        xcb_disconnect(x11);
        x11 = NULL;
        return;
    }
    may_seek = has_window;
    intern_atoms();
    root = xcb_setup_roots_iterator(xcb_get_setup(x11)).data->root;
    helper = xcb_generate_id(x11);
    uint32_t events = XCB_EVENT_MASK_PROPERTY_CHANGE, version = XDND_VERSION;
    xcb_create_window(x11, 0, helper, root, -1, -1, 1, 1, 0, XCB_WINDOW_CLASS_INPUT_ONLY, XCB_COPY_FROM_PARENT, XCB_CW_EVENT_MASK, &events);
    xcb_change_property(x11, XCB_PROP_MODE_REPLACE, helper, atoms[XDND_AWARE], XCB_ATOM_ATOM, 32, 1, &version);
    xcb_change_property(x11, XCB_PROP_MODE_REPLACE, helper, atoms[XDND_PROXY], XCB_ATOM_WINDOW, 32, 1, &helper);
    follow_clipboard();
    ask_selection(CLIPBOARD, TARGETS, TARGETS_HERE, XCB_CURRENT_TIME);
}

int x11_fd(void) { return x11 ? xcb_get_file_descriptor(x11) : -1; }
bool x11_is_seeking(void) { return x11 && tries_left > 0; }
uint32_t x11_window(void) { return window; }

bool x11_fetch(CopiedKind kind) {
    if (!x11) return false;
    bool is_picture = kind == COPIED_PICTURE;
    ask_selection(CLIPBOARD, is_picture ? PNG : URI_LIST, is_picture ? PICTURE_HERE : PATHS_HERE, XCB_CURRENT_TIME);
    return true;
}

static xcb_get_property_reply_t *read_property(xcb_window_t of, xcb_atom_t name, bool takes) {
    return xcb_get_property_reply(x11, xcb_get_property(x11, takes, of, name, XCB_GET_PROPERTY_TYPE_ANY, 0, WHOLE), NULL);
}

static bool is_ours(xcb_window_t one) {
    xcb_get_property_reply_t *reply = read_property(one, atoms[PID], false);
    bool is_ours = reply && reply->value_len == 1 && *(uint32_t *)xcb_get_property_value(reply) == (uint32_t)getpid();
    free(reply);
    return is_ours;
}

static xcb_window_t first_of_ours(const xcb_window_t *windows, uint32_t count) {
    for (uint32_t i = 0; i < count; i++) if (is_ours(windows[i])) return windows[i];
    return XCB_WINDOW_NONE;
}

static void seek_window(void) {
    pthread_mutex_lock(&desk.lock);
    uint64_t host = desk.host;
    pthread_mutex_unlock(&desk.lock);
    if (may_seek && host != sought_host) {
        sought_host = host;
        tries_left = MOST_TRIES;
    }
    if (tries_left == 0) return;
    tries_left--;
    xcb_get_property_reply_t *clients = read_property(root, atoms[CLIENTS], false);
    xcb_window_t found = clients ? first_of_ours(xcb_get_property_value(clients), clients->value_len) : XCB_WINDOW_NONE;
    free(clients);
    if (!found) {
        xcb_query_tree_reply_t *tree = xcb_query_tree_reply(x11, xcb_query_tree(x11, root), NULL);
        if (tree) found = first_of_ours(xcb_query_tree_children(tree), tree->children_len);
        free(tree);
    }
    if (!found) return;
    tries_left = 0;
    window = found;
    uint32_t version = XDND_VERSION;
    xcb_change_property(x11, XCB_PROP_MODE_REPLACE, window, atoms[XDND_AWARE], XCB_ATOM_ATOM, 32, 1, &version);
    xcb_change_property(x11, XCB_PROP_MODE_REPLACE, window, atoms[XDND_PROXY], XCB_ATOM_WINDOW, 32, 1, &helper);
}

static void tell_source(int type, uint32_t flags, xcb_atom_t action) {
    xcb_client_message_event_t message = { .response_type = XCB_CLIENT_MESSAGE, .format = 32, .window = drag.source, .type = atoms[type] };
    bool is_status = type == XDND_STATUS;
    message.data.data32[0] = window;
    message.data.data32[1] = flags;
    message.data.data32[is_status ? 4 : 2] = action;
    xcb_send_event(x11, 0, drag.source, 0, (const char *)&message);
}

static void change_drag(uint32_t next) {
    pthread_mutex_lock(&desk.lock);
    desk.drag = next;
    pthread_mutex_unlock(&desk.lock);
    desk_changed();
}

static bool offers(const xcb_atom_t *types, uint32_t count, int wanted) {
    for (uint32_t i = 0; i < count; i++) if (types[i] == atoms[wanted]) return true;
    return false;
}

static void on_enter(const uint32_t *data) {
    drag = (Drag){ .source = data[0] };
    if (data[1] & HAS_MORE_TYPES) {
        xcb_get_property_reply_t *types = read_property(drag.source, atoms[XDND_TYPES], false);
        drag.has_files = types && offers(xcb_get_property_value(types), types->value_len, URI_LIST);
        free(types);
    } else {
        drag.has_files = offers(data + 2, 3, URI_LIST);
    }
    uint32_t events = XCB_EVENT_MASK_STRUCTURE_NOTIFY;
    xcb_change_window_attributes(x11, drag.source, XCB_CW_EVENT_MASK, &events);
}

static bool takes_drop_at(float x, float y) {
    bool takes = false;
    for (size_t i = 0; i < desk.zone_count; i++) {
        Zone zone = desk.zones[i];
        if (x >= zone.x && y >= zone.y && x < zone.x + zone.w && y < zone.y + zone.h) takes = zone.takes != 0.0f;
    }
    return takes;
}

static void on_position(const uint32_t *data) {
    if (data[0] != drag.source) return;
    if (drag.has_files && !drag.has_asked) ask_selection(XDND_SELECTION, URI_LIST, DRAG_HERE, data[3]);
    drag.has_asked = true;
    xcb_translate_coordinates_reply_t *at = xcb_translate_coordinates_reply(
        x11, xcb_translate_coordinates(x11, root, window, (int16_t)(data[2] >> 16), (int16_t)data[2]), NULL);
    if (at) {
        pthread_mutex_lock(&desk.lock);
        float x = (float)at->dst_x / desk.scale, y = (float)at->dst_y / desk.scale;
        bool has_moved = x != desk.x || y != desk.y;
        desk.x = x;
        desk.y = y;
        drag.is_accepted = drag.has_files && takes_drop_at(x, y);
        pthread_mutex_unlock(&desk.lock);
        if (has_moved && drag.has_paths) desk_changed();
    }
    free(at);
    tell_source(XDND_STATUS, WANTS_EVERY_MOVE | (drag.is_accepted ? ACCEPTS : 0), drag.is_accepted ? atoms[XDND_COPY] : XCB_ATOM_NONE);
}

static void end_drag(void) {
    bool is_taken = drag.is_dropped && drag.is_accepted && drag.has_paths;
    if (drag.is_dropped) tell_source(XDND_FINISHED, is_taken ? ACCEPTS : 0, is_taken ? atoms[XDND_COPY] : XCB_ATOM_NONE);
    if (drag.has_paths) change_drag(is_taken ? DROPPED : NO_DRAG);
    drag = (Drag){ 0 };
}

static void on_drop(const uint32_t *data) {
    if (data[0] != drag.source) return;
    drag.is_dropped = true;
    if (!drag.has_asked || drag.has_paths || !drag.is_accepted) end_drag();
}

static void take_dragged(Bytes bytes) {
    Bytes paths = paths_of(bytes);
    bytes_free(&bytes);
    drag.has_paths = drag.source && paths.size > 0;
    drag.has_files = drag.has_paths;
    if (drag.has_paths) {
        pthread_mutex_lock(&desk.lock);
        bytes_free(&desk.dragged_paths);
        desk.dragged_paths = paths;
        desk.turn++;
        pthread_mutex_unlock(&desk.lock);
        change_drag(DRAGGED_OVER);
    } else {
        bytes_free(&paths);
    }
    if (drag.is_dropped) end_drag();
}

static void take_targets(Bytes bytes) {
    const xcb_atom_t *types = (const xcb_atom_t *)bytes.bytes;
    uint32_t count = (uint32_t)(bytes.size / sizeof *types);
    bool has_text = offers(types, count, UTF8) || offers(types, count, PLAIN) || offers(types, count, PLAIN_UTF8);
    clipboard_offers((offers(types, count, URI_LIST) ? OFFERS_PATHS : 0) | (offers(types, count, PNG) ? OFFERS_PICTURE : 0) | (has_text ? OFFERS_TEXT : 0));
    bytes_free(&bytes);
}

static void take(int property, Bytes bytes) {
    if (property == TARGETS_HERE) take_targets(bytes);
    if (property == PATHS_HERE) clipboard_got(COPIED_PATHS, bytes);
    if (property == PICTURE_HERE) clipboard_got(COPIED_PICTURE, bytes);
    if (property == DRAG_HERE) take_dragged(bytes);
}

static void take_part(int property) {
    Incoming *one = &incoming[property];
    xcb_get_property_reply_t *reply = read_property(helper, atoms[property], true);
    if (reply && reply->type == atoms[INCR]) {
        one->is_growing = true;
        free(reply);
        return;
    }
    size_t size = reply ? (size_t)xcb_get_property_value_length(reply) : 0;
    bytes_add(&one->bytes, reply ? xcb_get_property_value(reply) : NULL, size);
    free(reply);
    if (one->is_growing && size > 0) return;
    Bytes whole = one->bytes;
    *one = (Incoming){ 0 };
    take(property, whole);
}

static int property_for(xcb_atom_t selection, xcb_atom_t type) {
    if (selection == atoms[XDND_SELECTION]) return DRAG_HERE;
    if (type == atoms[TARGETS]) return TARGETS_HERE;
    return type == atoms[PNG] ? PICTURE_HERE : PATHS_HERE;
}

static void on_message(const xcb_client_message_event_t *message) {
    const uint32_t *data = message->data.data32;
    if (message->type == atoms[XDND_ENTER]) on_enter(data);
    if (message->type == atoms[XDND_POSITION]) on_position(data);
    if (message->type == atoms[XDND_LEAVE] && data[0] == drag.source) end_drag();
    if (message->type == atoms[XDND_DROP]) on_drop(data);
}

static void on_event(const xcb_generic_event_t *event) {
    uint8_t type = event->response_type & 0x7f;
    if (type == XCB_CLIENT_MESSAGE) on_message((const xcb_client_message_event_t *)event);
    if (type == XCB_SELECTION_NOTIFY) {
        const xcb_selection_notify_event_t *notice = (const xcb_selection_notify_event_t *)event;
        int property = property_for(notice->selection, notice->target);
        if (notice->property) take_part(property); else take(property, (Bytes){ 0 });
    }
    if (type == XCB_PROPERTY_NOTIFY) {
        const xcb_property_notify_event_t *notice = (const xcb_property_notify_event_t *)event;
        for (int i = TARGETS_HERE; i < ATOM_COUNT; i++) {
            if (notice->state == XCB_PROPERTY_NEW_VALUE && notice->atom == atoms[i] && incoming[i].is_growing) take_part(i);
        }
    }
    if (type == XCB_DESTROY_NOTIFY && ((const xcb_destroy_notify_event_t *)event)->window == drag.source) end_drag();
    if (selection_changed && type == selection_changed) ask_selection(CLIPBOARD, TARGETS, TARGETS_HERE, XCB_CURRENT_TIME);
}

void x11_turn(void) {
    if (!x11) return;
    seek_window();
    for (xcb_generic_event_t *event; (event = xcb_poll_for_event(x11));) {
        on_event(event);
        free(event);
    }
    xcb_flush(x11);
    if (!xcb_connection_has_error(x11)) return;
    xcb_disconnect(x11);
    x11 = NULL;
}
#else
void x11_start(bool has_window) { (void)has_window; }
int x11_fd(void) { return -1; }
bool x11_is_seeking(void) { return false; }
void x11_turn(void) {}
bool x11_fetch(CopiedKind kind) { (void)kind; return false; }
uint32_t x11_window(void) { return 0; }
#endif
