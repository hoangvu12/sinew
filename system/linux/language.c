#include "desk.h"
#include "../unicode/patterns.h"
#include <dlfcn.h>
#include <stdio.h>

typedef uint16_t Unit;

#define LIBRARY(X) \
    X(int32_t, uloc_forLanguageTag, (const char *tag, char *out, int32_t room, int32_t *read, int *status)) \
    X(int32_t, uloc_toLanguageTag, (const char *name, char *out, int32_t room, int8_t is_strict, int *status)) \
    X(int8_t, uloc_isRightToLeft, (const char *name)) \
    X(void *, udat_open, (int time, int date, const char *name, const Unit *zone, int32_t zone_size, const Unit *pattern, int32_t size, int *status)) \
    X(void, udat_close, (void *dates)) \
    X(int32_t, udat_getSymbols, (const void *dates, int kind, int32_t at, Unit *out, int32_t room, int *status)) \
    X(void *, udatpg_open, (const char *name, int *status)) \
    X(void, udatpg_close, (void *patterns)) \
    X(int32_t, udatpg_getBestPattern, (void *patterns, const Unit *asked, int32_t size, Unit *out, int32_t room, int *status)) \
    X(const Unit *, udatpg_getDateTimeFormat, (const void *patterns, int32_t *size)) \
    X(int32_t, udatpg_getFieldDisplayName, (const void *patterns, int field, int width, Unit *out, int32_t room, int *status)) \
    X(void *, unum_open, (int style, const Unit *pattern, int32_t size, const char *name, void *problem, int *status)) \
    X(void, unum_close, (void *numbers)) \
    X(int32_t, unum_getSymbol, (const void *numbers, int symbol, Unit *out, int32_t room, int *status)) \
    X(int32_t, unum_toPattern, (const void *numbers, int8_t is_localized, Unit *out, int32_t room, int *status)) \
    X(void *, ucal_open, (const Unit *zone, int32_t size, const char *name, int kind, int *status)) \
    X(void, ucal_close, (void *calendar)) \
    X(int32_t, ucal_getAttribute, (const void *calendar, int attribute)) \
    X(char *, u_strToUTF8, (char *out, int32_t room, int32_t *size, const Unit *text, int32_t text_size, int *status))

#define POINTER(result, name, arguments) result (*name) arguments;
static struct { LIBRARY(POINTER) } icu;

enum { NEWEST = 99, OLDEST = 60, ROOM = 256 };
enum { FULL = 0, DECIMAL = 1, CURRENCY = 2, PERCENT = 3, GREGORIAN = 1, FIRST_DAY_OF_WEEK = 1 };
enum { DECIMAL_SIGN = 0, GROUP_SIGN = 1, ZERO = 4, ONE = 18 };
enum { MONTHS = 1, SHORT_MONTHS = 2, AM_PM = 5, MONTHS_ALONE = 10, SHORT_MONTHS_ALONE = 11, WEEKDAYS_ALONE = 13, SHORT_WEEKDAYS_ALONE = 14, NARROW_WEEKDAYS_ALONE = 15 };

static void *library;
static int version;

static void open_library(void) {
    for (version = NEWEST; version >= OLDEST; version--) {
        char name[32];
        snprintf(name, sizeof name, "libicui18n.so.%d", version);
        library = dlopen(name, RTLD_LAZY | RTLD_LOCAL);
        if (library) return;
    }
}

void *language_function(const char *name) {
    static pthread_once_t once = PTHREAD_ONCE_INIT;
    pthread_once(&once, open_library);
    if (!library) return NULL;
    char versioned[64];
    snprintf(versioned, sizeof versioned, "%s_%d", name, version);
    void *found = dlsym(library, versioned);
    return found ? found : dlsym(library, name);
}

static bool load(void) {
#define FIND(result, symbol, arguments) if (!icu.symbol && !(icu.symbol = (result (*) arguments)language_function(#symbol))) return false;
    LIBRARY(FIND)
    return true;
}

typedef struct { char text[ROOM * 3]; } Text;

static Text text_of(const Unit *units, int32_t size, int status) {
    Text out = { "" };
    if (status <= 0 && size < ROOM) icu.u_strToUTF8(out.text, sizeof out.text - 1, NULL, units, size, &status);
    return out;
}

static void add(Bytes *all, const char *text) { bytes_add(all, text, strlen(text) + 1); }

static void add_names(Bytes *all, const void *dates, int kind, int first, int count, int turn) {
    for (int i = 0; i < count; i++) {
        Unit units[ROOM];
        int status = 0;
        int32_t size = icu.udat_getSymbols(dates, kind, first + (i + turn) % count, units, ROOM, &status);
        add(all, text_of(units, size, status).text);
    }
}

static Text symbol(const void *numbers, int kind) {
    Unit units[ROOM];
    int status = 0;
    int32_t size = icu.unum_getSymbol(numbers, kind, units, ROOM, &status);
    return text_of(units, size, status);
}

static Text number_pattern(const char *name, int style) {
    Unit units[ROOM];
    int status = 0;
    void *numbers = icu.unum_open(style, NULL, 0, name, NULL, &status);
    if (status > 0) return (Text){ "" };
    int32_t size = icu.unum_toPattern(numbers, 0, units, ROOM, &status);
    icu.unum_close(numbers);
    return text_of(units, size, status);
}

static void add_picture(Bytes *all, void *patterns, const char *asked) {
    Unit skeleton[32], units[ROOM];
    int32_t asked_size = 0;
    for (; asked[asked_size]; asked_size++) skeleton[asked_size] = (Unit)asked[asked_size];
    int status = 0;
    int32_t size = icu.udatpg_getBestPattern(patterns, skeleton, asked_size, units, ROOM, &status);
    Text pattern = text_of(units, size, status);
    char out[sizeof pattern.text * 4];
    sinew_picture_of(pattern.text, out);
    add(all, out);
}

static void add_before_time(Bytes *all, const void *patterns) {
    int32_t size = 0;
    const Unit *units = icu.udatpg_getDateTimeFormat(patterns, &size);
    Text whole = text_of(units, size, 0);
    char *from = strchr(whole.text, '}'), *to = from ? strchr(from, '{') : NULL;
    if (to) *to = '\0';
    add(all, to ? from + 1 : " ");
}

static void own_name(const char *kind, char *out, size_t room) {
    const char *found = getenv("LC_ALL");
    if (!found || !*found) found = getenv(kind);
    if (!found || !*found) found = getenv("LANG");
    snprintf(out, room, "%s", found ? found : "");
    out[strcspn(out, ".@")] = '\0';
}

static bool is_plain(const char *name) { return !*name || strcmp(name, "C") == 0 || strcmp(name, "POSIX") == 0; }

static Bytes describe(const char *name, const char *numbers_name) {
    Bytes all = { 0 };
    char dates_name[ROOM], plain_digits_name[ROOM * 2], tag[ROOM] = "", digits[ROOM] = "", first_day[2] = "0";
    int status = 0;
    snprintf(dates_name, sizeof dates_name, "%.200s@calendar=gregorian", name);
    snprintf(plain_digits_name, sizeof plain_digits_name, "%s@numbers=latn", numbers_name);
    if (icu.uloc_isRightToLeft(numbers_name)) numbers_name = plain_digits_name;
    void *dates = icu.udat_open(FULL, FULL, dates_name, NULL, 0, NULL, 0, &status);
    if (status > 0) return all;
    void *patterns = icu.udatpg_open(dates_name, &status);
    void *numbers = icu.unum_open(DECIMAL, NULL, 0, numbers_name, NULL, &status);
    void *calendar = icu.ucal_open(NULL, 0, dates_name, GREGORIAN, &status);
    if (status <= 0) {
        icu.uloc_toLanguageTag(name, tag, sizeof tag, 0, &status);
        for (int i = 0; i < 10; i++) strncat(digits, symbol(numbers, i == 0 ? ZERO : ONE + i - 1).text, sizeof digits - strlen(digits) - 1);
        first_day[0] = (char)('0' + (icu.ucal_getAttribute(calendar, FIRST_DAY_OF_WEEK) + 5) % 7);
        add(&all, tag);
        add(&all, icu.uloc_isRightToLeft(name) ? "right" : "left");
        add(&all, first_day);
        add(&all, symbol(numbers, DECIMAL_SIGN).text);
        add(&all, symbol(numbers, GROUP_SIGN).text);
        add(&all, strstr(number_pattern(numbers_name, DECIMAL).text, "#,##,##0") ? "2" : "3");
        add(&all, digits);
        add(&all, sinew_sign_place(number_pattern(numbers_name, PERCENT).text, "%"));
        add(&all, sinew_sign_place(number_pattern(numbers_name, CURRENCY).text, "\u00a4"));
        add_picture(&all, patterns, "yMd");
        add_picture(&all, patterns, "yMMMMEEEEd");
        add_picture(&all, patterns, "yMMMM");
        add_picture(&all, patterns, "jms");
        add_before_time(&all, patterns);
        add_names(&all, dates, AM_PM, 0, 2, 0);
        add_names(&all, dates, MONTHS_ALONE, 0, 12, 0);
        add_names(&all, dates, SHORT_MONTHS_ALONE, 0, 12, 0);
        add_names(&all, dates, MONTHS, 0, 12, 0);
        add_names(&all, dates, SHORT_MONTHS, 0, 12, 0);
        add_names(&all, dates, WEEKDAYS_ALONE, 1, 7, 1);
        add_names(&all, dates, SHORT_WEEKDAYS_ALONE, 1, 7, 1);
        add_names(&all, dates, NARROW_WEEKDAYS_ALONE, 1, 7, 1);
        static const int fields[] = { 1, 3, 9, 11, 12, 13, 10 };
        for (size_t i = 0; i < sizeof fields / sizeof *fields; i++) {
            Unit units[ROOM];
            int problem = 0;
            int32_t size = icu.udatpg_getFieldDisplayName(patterns, fields[i], 0, units, ROOM, &problem);
            add(&all, text_of(units, size, problem).text);
        }
    }
    icu.ucal_close(calendar);
    icu.unum_close(numbers);
    icu.udatpg_close(patterns);
    icu.udat_close(dates);
    return all;
}

uint64_t sinew_linux_language(const uint8_t *tag, uint64_t tag_size, uint8_t *out, uint64_t room) {
    char name[ROOM] = "", numbers_name[ROOM] = "", asked[ROOM] = "";
    if (tag_size >= ROOM || !load()) return 0;
    if (tag_size == 0) {
        own_name("LC_TIME", name, sizeof name);
        own_name("LC_NUMERIC", numbers_name, sizeof numbers_name);
    } else {
        int status = 0;
        memcpy(asked, tag, tag_size);
        icu.uloc_forLanguageTag(asked, name, sizeof name, NULL, &status);
        memcpy(numbers_name, name, sizeof name);
    }
    if (is_plain(name)) return 0;
    if (is_plain(numbers_name)) memcpy(numbers_name, "en_US", 6);
    Bytes all = describe(name, numbers_name);
    uint64_t size = all.size;
    if (size > 0 && size <= room) memcpy(out, all.bytes, size);
    bytes_free(&all);
    return size;
}
