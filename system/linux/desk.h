#pragma once
#define _GNU_SOURCE
#include <pthread.h>
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

#if __has_include(<xcb/xcb.h>) && __has_include(<wayland-client.h>)
#define SINEW_HAS_WINDOWS 1
#else
#define SINEW_HAS_WINDOWS 0
#endif

typedef struct { char *bytes; size_t size; } Bytes;
typedef struct { float x, y, w, h, takes; } Zone;
typedef enum { COPIED_PATHS, COPIED_PICTURE } CopiedKind;

enum { LIGHT = 1, DARK = 2, FEWER_ANIMATIONS = 4, SETTINGS = 7, MOUSE = 8, TOUCH = 16, POINTERS = 24 };
enum { OFFERS_PATHS = 1, OFFERS_PICTURE = 2, OFFERS_TEXT = 4 };
enum { NO_DRAG, DRAGGED_OVER, DROPPED };
enum { MOST_ZONES = 256 };

typedef enum { NOT_CHOOSING, ASKED, OPENED, CHOSEN, GIVEN_UP } Choosing;

typedef struct {
    pthread_mutex_t lock;
    pthread_cond_t picture_came;
    uint32_t answers;
    bool wants_files;

    uint32_t copied;
    Bytes copied_paths;
    Bytes picture;
    bool wants_picture;

    Zone zones[MOST_ZONES];
    size_t zone_count;
    float scale;
    uint64_t host;
    uint32_t drag;
    uint32_t turn;
    float x, y;
    Bytes dragged_paths;

    Choosing choosing;
    const char *filter;
    size_t filter_size;
    bool takes_many, takes_folder;
    Bytes chosen_paths;
} Desk;

extern Desk desk;

void desk_changed(void);
void desk_ring(void);
bool takes_drop_at(float x, float y);
void desk_answer(uint32_t kinds, uint32_t answers);
void bytes_add(Bytes *bytes, const void *more, size_t size);
void bytes_free(Bytes *bytes);
void paths_add(Bytes *paths, const char *uri, size_t size);
Bytes paths_of(Bytes uris);

void clipboard_offers(uint32_t offers);
void clipboard_got(CopiedKind kind, Bytes bytes);

void portal_start(void);
int portal_fd(void);
void portal_turn(void);

bool wayland_start(void);
int wayland_fd(void);
int wayland_pipe(void);
void wayland_turn(void);
bool wayland_fetch(CopiedKind kind);

void x11_start(bool has_window);
int x11_fd(void);
bool x11_is_seeking(void);
void x11_turn(void);
bool x11_fetch(CopiedKind kind);
uint32_t x11_window(void);

int drop_pipe(void);
void drop_turn(void);

void *language_function(const char *name);

bool find_levels(const uint32_t *letters, size_t count, bool starts_right, uint8_t *levels);

int pointers_start(void);
void pointers_turn(int fd);
