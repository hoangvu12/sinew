#include "desk.h"
#include <stdio.h>
#include <sys/inotify.h>
#include <unistd.h>

enum { IS_DIRECT = 2 };

static void look(void) {
    FILE *devices = fopen("/proc/bus/input/devices", "re");
    if (!devices) return;
    char line[1024];
    uint32_t found = 0;
    bool is_pointer = false, is_direct = false;
    while (fgets(line, sizeof line, devices)) {
        if (strncmp(line, "H: Handlers=", 12) == 0) is_pointer = strstr(line, "mouse") != NULL;
        if (strncmp(line, "B: PROP=", 8) == 0) is_direct = strtoul(line + 8, NULL, 16) & IS_DIRECT;
        if (line[0] != '\n') continue;
        if (is_pointer) found |= is_direct ? TOUCH : MOUSE;
        is_pointer = is_direct = false;
    }
    fclose(devices);
    desk_answer(POINTERS, found);
}

int pointers_start(void) {
    int changes = inotify_init1(IN_CLOEXEC | IN_NONBLOCK);
    if (changes >= 0) inotify_add_watch(changes, "/dev/input", IN_CREATE | IN_DELETE);
    look();
    return changes;
}

void pointers_turn(int fd) {
    char events[4096];
    while (read(fd, events, sizeof events) > 0) {}
    look();
}
