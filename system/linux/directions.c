// https://github.com/anomalyco/blood/issues/2487
#include "desk.h"

typedef uint16_t Unit;

static struct {
    void *(*open)(void);
    void (*close)(void *paragraph);
    void (*set)(void *paragraph, const Unit *text, int32_t size, uint8_t level, uint8_t *forced, int *status);
    const uint8_t *(*levels)(void *paragraph, int *status);
} bidi;

static void find_functions(void) {
    bidi.open = language_function("ubidi_open");
    bidi.close = language_function("ubidi_close");
    bidi.set = language_function("ubidi_setPara");
    bidi.levels = language_function("ubidi_getLevels");
}

static bool runs_from_right(uint32_t letter) {
    return (letter >= 0x590 && letter < 0x900) || (letter >= 0xfb1d && letter < 0xfe00) || (letter >= 0xfe70 && letter < 0xff00)
        || (letter >= 0x10800 && letter < 0x11000) || (letter >= 0x1e800 && letter < 0x1f000);
}

static bool ask_levels(const uint32_t *letters, size_t count, uint8_t *levels) {
    Unit *units = calloc(count * 2, sizeof *units);
    void *paragraph = bidi.open();
    int32_t size = 0;
    for (size_t i = 0; units && i < count; i++) {
        bool is_pair = letters[i] > 0xffff;
        if (is_pair) units[size++] = (Unit)(0xd7c0 + (letters[i] >> 10));
        units[size++] = is_pair ? (Unit)(0xdc00 + (letters[i] & 0x3ff)) : (Unit)letters[i];
    }
    int status = 0;
    if (units && paragraph) bidi.set(paragraph, units, size, levels[0], NULL, &status);
    const uint8_t *found = units && paragraph && status <= 0 ? bidi.levels(paragraph, &status) : NULL;
    bool is_mixed = false;
    for (size_t i = 0, at = 0; found && i < count; at += letters[i++] > 0xffff ? 2 : 1) {
        is_mixed |= found[at] != levels[i];
        levels[i] = found[at];
    }
    if (paragraph) bidi.close(paragraph);
    free(units);
    return is_mixed;
}

bool find_levels(const uint32_t *letters, size_t count, bool starts_right, uint8_t *levels) {
    static pthread_once_t once = PTHREAD_ONCE_INIT;
    memset(levels, starts_right, count);
    size_t at = 0;
    while (at < count && !runs_from_right(letters[at])) at++;
    if (at == count) return false;
    pthread_once(&once, find_functions);
    return bidi.open && bidi.close && bidi.set && bidi.levels && count < INT32_MAX / 2 && ask_levels(letters, count, levels);
}
