#include "patterns.h"
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

const char *sinew_sign_place(const char *pattern, const char *sign) {
    const char *at = strstr(pattern, sign), *digits = strpbrk(pattern, "#0");
    bool is_before = at && digits && at < digits;
    const char *beside = is_before ? at + strlen(sign) : at;
    bool has_space = at && (is_before ? digits > beside : at > pattern && !strchr("0#", at[-1]));
    if (is_before) return has_space ? "before space" : "before";
    return has_space ? "after space" : "after";
}

static bool skip(const char **at, const char *mark) {
    size_t size = strlen(mark);
    if (strncmp(*at, mark, size) != 0) return false;
    *at += size;
    return true;
}

void sinew_picture_of(const char *pattern, char *out) {
    size_t length = 0;
    bool is_quoted = false;
    for (const char *at = pattern; *at;) {
        if (skip(&at, "\u200e") || skip(&at, "\u200f") || skip(&at, "\u061c")) continue;
        if (skip(&at, "\u202f")) {
            out[length++] = ' ';
            continue;
        }
        if (*at == '\'') is_quoted = !is_quoted;
        size_t count = is_quoted ? 1 : strspn(at, (char[]){ *at, '\0' });
        char letter = *at;
        const char *picture = NULL;
        if (!is_quoted) {
            switch (letter) {
                case 'y': case 'u': picture = count == 2 ? "yy" : "yyyy"; break;
                case 'E': case 'c': picture = count > 3 ? "dddd" : "ddd"; break;
                case 'a': case 'b': case 'B': picture = "tt"; break;
                case 'L': letter = 'M'; break;
                case 'K': letter = 'h'; break;
                case 'k': letter = 'H'; break;
                case 'G':
                    picture = "";
                    if (length > 0 && out[length - 1] == ' ') length--;
                    break;
            }
        }
        if (picture) length += (size_t)sprintf(out + length, "%s", picture);
        else for (size_t i = 0; i < count; i++) out[length++] = letter;
        at += count;
    }
    out[length] = '\0';
}
