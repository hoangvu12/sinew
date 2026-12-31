#include "desk.h"
#include <dlfcn.h>
#include <stdio.h>
#include <sys/stat.h>

typedef struct Connection Connection;
typedef struct Message Message;
typedef struct { void *held[16]; } Reader;

enum { SESSION_BUS = 0, REPLY = 2, FAILURE = 3 };

#define LIBRARY(X) \
    X(uint32_t, threads_init_default, (void)) \
    X(Connection *, bus_get_private, (int bus, void *error)) \
    X(void, bus_add_match, (Connection *, const char *rule, void *error)) \
    X(void, connection_set_exit_on_disconnect, (Connection *, uint32_t exits)) \
    X(uint32_t, connection_get_unix_fd, (Connection *, int *fd)) \
    X(uint32_t, connection_get_is_connected, (Connection *)) \
    X(uint32_t, connection_read_write, (Connection *, int wait_ms)) \
    X(uint32_t, connection_send, (Connection *, Message *, uint32_t *serial)) \
    X(void, connection_flush, (Connection *)) \
    X(Message *, connection_pop_message, (Connection *)) \
    X(Message *, message_new_method_call, (const char *service, const char *path, const char *interface, const char *method)) \
    X(void, message_unref, (Message *)) \
    X(int, message_get_type, (Message *)) \
    X(uint32_t, message_get_reply_serial, (Message *)) \
    X(uint32_t, message_is_signal, (Message *, const char *interface, const char *name)) \
    X(const char *, message_get_path, (Message *)) \
    X(uint32_t, message_iter_init, (Message *, Reader *)) \
    X(void, message_iter_init_append, (Message *, Reader *)) \
    X(int, message_iter_get_arg_type, (Reader *)) \
    X(void, message_iter_get_basic, (Reader *, void *value)) \
    X(void, message_iter_recurse, (Reader *, Reader *inside)) \
    X(uint32_t, message_iter_next, (Reader *)) \
    X(uint32_t, message_iter_append_basic, (Reader *, int type, const void *value)) \
    X(uint32_t, message_iter_open_container, (Reader *, int type, const char *signature, Reader *inside)) \
    X(uint32_t, message_iter_close_container, (Reader *, Reader *inside))

#define POINTER(result, name, arguments) result (*name) arguments;
static struct { LIBRARY(POINTER) } dbus;

static const char SERVICE[] = "org.freedesktop.portal.Desktop";
static const char OBJECT[] = "/org/freedesktop/portal/desktop";
static const char SETTINGS_PORTAL[] = "org.freedesktop.portal.Settings";
static const char REQUEST[] = "org.freedesktop.portal.Request";
static const char COMMON[] = "org.freedesktop.appearance";
static const char GNOME[] = "org.gnome.desktop.interface";
static const char KDE[] = "org.kde.kdeglobals.KDE";

static Connection *bus;
static uint32_t settings_serial, choose_serial;
static char request[256];

static bool load(void) {
    void *library = dlopen("libdbus-1.so.3", RTLD_NOW | RTLD_LOCAL);
    if (!library) return false;
#define FIND(result, name, arguments) if (!(dbus.name = (result (*) arguments)dlsym(library, "dbus_" #name))) return false;
    LIBRARY(FIND)
    return true;
}

static bool has_bus(void) {
    if (getenv("DBUS_SESSION_BUS_ADDRESS")) return true;
    const char *folder = getenv("XDG_RUNTIME_DIR");
    char path[512];
    struct stat found;
    return folder && snprintf(path, sizeof path, "%s/bus", folder) < (int)sizeof path && stat(path, &found) == 0;
}

static uint32_t send(Message *message) {
    uint32_t serial = 0;
    dbus.connection_send(bus, message, &serial);
    dbus.message_unref(message);
    dbus.connection_flush(bus);
    return serial;
}

static void ask_settings(void) {
    Message *message = dbus.message_new_method_call(SERVICE, OBJECT, SETTINGS_PORTAL, "ReadAll");
    if (!message) return;
    Reader all, names;
    dbus.message_iter_init_append(message, &all);
    dbus.message_iter_open_container(&all, 'a', "s", &names);
    const char *wanted[] = { COMMON, GNOME, KDE };
    for (size_t i = 0; i < sizeof wanted / sizeof *wanted; i++) dbus.message_iter_append_basic(&names, 's', &wanted[i]);
    dbus.message_iter_close_container(&all, &names);
    settings_serial = send(message);
}

void portal_start(void) {
    if (!has_bus() || !load()) return;
    dbus.threads_init_default();
    bus = dbus.bus_get_private(SESSION_BUS, NULL);
    if (!bus) return;
    dbus.connection_set_exit_on_disconnect(bus, 0);
    dbus.bus_add_match(bus, "type='signal',sender='org.freedesktop.portal.Desktop',interface='org.freedesktop.portal.Settings',member='SettingChanged'", NULL);
    dbus.bus_add_match(bus, "type='signal',sender='org.freedesktop.portal.Desktop',interface='org.freedesktop.portal.Request',member='Response'", NULL);
    dbus.bus_add_match(bus, "type='signal',sender='org.freedesktop.DBus',member='NameOwnerChanged',arg0='org.freedesktop.portal.Desktop'", NULL);
    ask_settings();
}

int portal_fd(void) {
    int fd = -1;
    if (bus) dbus.connection_get_unix_fd(bus, &fd);
    return fd;
}

static Reader inside(Reader *reader) {
    Reader inner;
    dbus.message_iter_recurse(reader, &inner);
    return inner;
}

static const char *text_at(Reader *reader) {
    const char *text = "";
    if (dbus.message_iter_get_arg_type(reader) == 's') dbus.message_iter_get_basic(reader, &text);
    return text;
}

static uint32_t number_at(Reader *reader) {
    uint32_t number = 0;
    int type = dbus.message_iter_get_arg_type(reader);
    if (type == 'u' || type == 'b') dbus.message_iter_get_basic(reader, &number);
    return number;
}

static void take_setting(const char *group, const char *key, Reader value) {
    static bool common_asks, gnome_asks, kde_asks;
    static uint32_t scheme;
    while (dbus.message_iter_get_arg_type(&value) == 'v') value = inside(&value);
    if (strcmp(group, COMMON) == 0 && strcmp(key, "color-scheme") == 0) scheme = number_at(&value) == 1 ? DARK : LIGHT;
    if (strcmp(group, COMMON) == 0 && strcmp(key, "reduced-motion") == 0) common_asks = number_at(&value) == 1;
    if (strcmp(group, GNOME) == 0 && strcmp(key, "enable-animations") == 0) gnome_asks = number_at(&value) == 0;
    if (strcmp(group, KDE) == 0 && strcmp(key, "AnimationDurationFactor") == 0) {
        const char *factor = text_at(&value);
        kde_asks = *factor && strtod(factor, NULL) == 0.0;
    }
    desk_answer(SETTINGS, scheme | (common_asks || gnome_asks || kde_asks ? FEWER_ANIMATIONS : 0));
}

static void take_settings(Reader answer) {
    if (dbus.message_iter_get_arg_type(&answer) != 'a') return;
    for (Reader groups = inside(&answer); dbus.message_iter_get_arg_type(&groups) == 'e'; dbus.message_iter_next(&groups)) {
        Reader group = inside(&groups);
        const char *name = text_at(&group);
        dbus.message_iter_next(&group);
        for (Reader keys = inside(&group); dbus.message_iter_get_arg_type(&keys) == 'e'; dbus.message_iter_next(&keys)) {
            Reader pair = inside(&keys);
            const char *key = text_at(&pair);
            dbus.message_iter_next(&pair);
            take_setting(name, key, pair);
        }
    }
}

static void end_choosing(Bytes paths) {
    pthread_mutex_lock(&desk.lock);
    bool is_awaited = desk.choosing == ASKED || desk.choosing == OPENED;
    if (is_awaited) {
        desk.chosen_paths = paths;
        desk.choosing = CHOSEN;
    }
    pthread_mutex_unlock(&desk.lock);
    request[0] = '\0';
    choose_serial = 0;
    if (is_awaited) desk_changed(); else bytes_free(&paths);
}

static void take_response(Reader answer) {
    Bytes paths = { 0 };
    uint32_t is_canceled = number_at(&answer);
    dbus.message_iter_next(&answer);
    if (!is_canceled) {
        for (Reader results = inside(&answer); dbus.message_iter_get_arg_type(&results) == 'e'; dbus.message_iter_next(&results)) {
            Reader pair = inside(&results);
            bool is_files = strcmp(text_at(&pair), "uris") == 0;
            dbus.message_iter_next(&pair);
            if (!is_files) continue;
            Reader list = inside(&pair);
            for (Reader uris = inside(&list); dbus.message_iter_get_arg_type(&uris) == 's'; dbus.message_iter_next(&uris)) {
                const char *uri = text_at(&uris);
                paths_add(&paths, uri, strlen(uri));
            }
        }
    }
    end_choosing(paths);
}

static void add_option(Reader *options, const char *name, const char *signature, Reader *pair, Reader *value) {
    dbus.message_iter_open_container(options, 'e', NULL, pair);
    dbus.message_iter_append_basic(pair, 's', &name);
    dbus.message_iter_open_container(pair, 'v', signature, value);
}

static void end_option(Reader *options, Reader *pair, Reader *value) {
    dbus.message_iter_close_container(pair, value);
    dbus.message_iter_close_container(options, pair);
}

static void add_yes(Reader *options, const char *name) {
    Reader pair, value;
    uint32_t yes = 1;
    add_option(options, name, "b", &pair, &value);
    dbus.message_iter_append_basic(&value, 'b', &yes);
    end_option(options, &pair, &value);
}

static void add_filter(Reader *options, const char *filter, size_t size) {
    Reader pair, value, filters, one, globs, glob;
    const char *end = filter + size;
    uint32_t is_glob = 0;
    add_option(options, "filters", "a(sa(us))", &pair, &value);
    dbus.message_iter_open_container(&value, 'a', "(sa(us))", &filters);
    dbus.message_iter_open_container(&filters, 'r', NULL, &one);
    dbus.message_iter_append_basic(&one, 's', &filter);
    dbus.message_iter_open_container(&one, 'a', "(us)", &globs);
    for (const char *at = filter + strlen(filter) + 1; at < end; at += strlen(at) + 1) {
        dbus.message_iter_open_container(&globs, 'r', NULL, &glob);
        dbus.message_iter_append_basic(&glob, 'u', &is_glob);
        dbus.message_iter_append_basic(&glob, 's', &at);
        dbus.message_iter_close_container(&globs, &glob);
    }
    dbus.message_iter_close_container(&one, &globs);
    dbus.message_iter_close_container(&filters, &one);
    dbus.message_iter_close_container(&value, &filters);
    end_option(options, &pair, &value);
}

static void ask_files(void) {
    Message *message = dbus.message_new_method_call(SERVICE, OBJECT, "org.freedesktop.portal.FileChooser", "OpenFile");
    if (!message) return;
    char owner[32] = "";
    if (x11_window()) snprintf(owner, sizeof owner, "x11:%x", x11_window());
    const char *owner_text = owner, *title = "Open";
    Reader all, options;
    dbus.message_iter_init_append(message, &all);
    dbus.message_iter_append_basic(&all, 's', &owner_text);
    dbus.message_iter_append_basic(&all, 's', &title);
    dbus.message_iter_open_container(&all, 'a', "{sv}", &options);
    pthread_mutex_lock(&desk.lock);
    if (desk.choosing == ASKED) {
        if (desk.takes_many) add_yes(&options, "multiple");
        if (desk.takes_folder) add_yes(&options, "directory");
        if (desk.filter_size > 0) add_filter(&options, desk.filter, desk.filter_size);
    }
    pthread_mutex_unlock(&desk.lock);
    dbus.message_iter_close_container(&all, &options);
    choose_serial = send(message);
}

static void close_request(void) {
    Message *message = request[0] ? dbus.message_new_method_call(SERVICE, request, REQUEST, "Close") : NULL;
    if (message) send(message);
    request[0] = '\0';
    choose_serial = 0;
}

static void serve_choosing(void) {
    pthread_mutex_lock(&desk.lock);
    Choosing now = desk.choosing;
    pthread_mutex_unlock(&desk.lock);
    if (now == ASKED && !choose_serial) {
        if (bus) ask_files();
        if (!choose_serial) end_choosing((Bytes){ 0 });
    }
    if (now == GIVEN_UP) close_request();
}

static void take_handle(Reader answer) {
    const char *path = "";
    if (dbus.message_iter_get_arg_type(&answer) == 'o') dbus.message_iter_get_basic(&answer, &path);
    snprintf(request, sizeof request, "%s", path);
    pthread_mutex_lock(&desk.lock);
    if (desk.choosing == ASKED) desk.choosing = OPENED;
    pthread_mutex_unlock(&desk.lock);
}

static void take_message(Message *message) {
    Reader answer = { 0 };
    dbus.message_iter_init(message, &answer);
    int type = dbus.message_get_type(message);
    uint32_t serial = dbus.message_get_reply_serial(message);
    if (type == REPLY && serial == settings_serial) take_settings(answer);
    if (type == REPLY && serial == choose_serial) take_handle(answer);
    if (type == FAILURE && serial == choose_serial) end_choosing((Bytes){ 0 });
    if (dbus.message_is_signal(message, SETTINGS_PORTAL, "SettingChanged")) {
        const char *group = text_at(&answer);
        dbus.message_iter_next(&answer);
        const char *key = text_at(&answer);
        dbus.message_iter_next(&answer);
        take_setting(group, key, answer);
    }
    if (dbus.message_is_signal(message, REQUEST, "Response") && strcmp(dbus.message_get_path(message), request) == 0) take_response(answer);
    if (dbus.message_is_signal(message, "org.freedesktop.DBus", "NameOwnerChanged")) {
        dbus.message_iter_next(&answer);
        dbus.message_iter_next(&answer);
        if (request[0] && !*text_at(&answer)) end_choosing((Bytes){ 0 });
    }
}

void portal_turn(void) {
    if (bus) {
        dbus.connection_read_write(bus, 0);
        for (Message *message; (message = dbus.connection_pop_message(bus));) {
            take_message(message);
            dbus.message_unref(message);
        }
        if (!dbus.connection_get_is_connected(bus)) {
            bus = NULL;
            end_choosing((Bytes){ 0 });
        }
    }
    serve_choosing();
}
