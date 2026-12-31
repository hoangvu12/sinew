// https://github.com/anomalyco/blood/issues/2861
#include "desk.h"

#if __has_include(<fontconfig/fontconfig.h>) && __has_include(<ft2build.h>) && __has_include(<hb.h>) && __has_include(<hb-ft.h>)
#include <dlfcn.h>
#include <fontconfig/fontconfig.h>
#include <ft2build.h>
#include FT_FREETYPE_H
#include <hb.h>
#include <hb-ft.h>
#include <hb-ot.h>

enum { GLYPH_BITS = 16, MOST_FONTS = 255, HEAVIEST = 9 };

typedef struct {
    FcPattern *pattern;
    FT_Face face;
    hb_font_t *shaper;
    bool is_known_to_blood;
} Font;
typedef struct { uint32_t start, count; hb_script_t script; uint8_t font, level; } Piece;
typedef struct { uint32_t *letters, *clusters; uint8_t *levels; Piece *pieces; uint32_t count, piece_count; } Line;

static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static FT_Library library;
static Font fonts[MOST_FONTS + 1];
static uint8_t font_count;
static FcFontSet *choices[HEAVIEST + 1];

static FcFontSet *choices_for(hb_font_t *asking, FT_Face face) {
    float (*style)(hb_font_t *, hb_tag_t) = (float (*)(hb_font_t *, hb_tag_t))dlsym(RTLD_DEFAULT, "hb_style_get_value");
    float weight = style ? style(asking, HB_TAG('w', 'g', 'h', 't')) : face->style_flags & FT_STYLE_FLAG_BOLD ? 700.0f : 400.0f;
    int step = weight < 100.0f ? 1 : weight > 900.0f ? HEAVIEST : (int)(weight / 100.0f + 0.5f);
    if (choices[step]) return choices[step];
    FcPattern *wish = FcPatternBuild(NULL, FC_FAMILY, FcTypeString, "DejaVu Sans", FC_FAMILY, FcTypeString, "sans-serif",
        FC_WEIGHT, FcTypeInteger, FcWeightFromOpenType(step * 100), FC_VARIABLE, FcTypeBool, FcFalse, (char *)NULL);
    if (!wish) return NULL;
    FcConfigSubstitute(NULL, wish, FcMatchPattern);
    FcDefaultSubstitute(wish);
    FcResult result;
    choices[step] = FcFontSort(NULL, wish, FcTrue, NULL, &result);
    FcPatternDestroy(wish);
    return choices[step];
}

static bool has_letter(FcPattern *pattern, uint32_t letter) {
    FcCharSet *letters;
    return FcPatternGetCharSet(pattern, FC_CHARSET, 0, &letters) == FcResultMatch && FcCharSetHasChar(letters, letter);
}

static uint8_t open_font(FcPattern *pattern) {
    for (uint8_t i = 1; i <= font_count; i++) if (fonts[i].pattern == pattern) return i;
    if (font_count == MOST_FONTS || (!library && FT_Init_FreeType(&library) != 0)) return 0;
    Font *font = &fonts[++font_count];
    FcChar8 *file = NULL, *family = NULL;
    int index = 0;
    font->pattern = pattern;
    FcPatternGetString(pattern, FC_FILE, 0, &file);
    FcPatternGetString(pattern, FC_FAMILY, 0, &family);
    FcPatternGetInteger(pattern, FC_INDEX, 0, &index);
    font->is_known_to_blood = family && strcmp((const char *)family, "DejaVu Sans") == 0;
    if (!file || index < 0 || FT_New_Face(library, (const char *)file, index, &font->face) != 0) return font_count;
    if (!FT_IS_SCALABLE(font->face) || FT_HAS_COLOR(font->face)) return font_count;
    font->shaper = hb_ft_font_create_referenced(font->face);
    hb_ot_font_set_funcs(font->shaper);
    return font_count;
}

static uint8_t font_for(uint32_t letter, hb_script_t script, uint8_t last, FcFontSet *from) {
    if (last && has_letter(fonts[last].pattern, letter)) return last;
    for (int i = 0; from && i < from->nfont; i++) {
        if (!has_letter(from->fonts[i], letter)) continue;
        uint8_t found = open_font(from->fonts[i]);
        bool is_left_to_blood = fonts[found].is_known_to_blood && hb_script_get_horizontal_direction(script) != HB_DIRECTION_RTL;
        return fonts[found].shaper && !is_left_to_blood ? found : 0;
    }
    return 0;
}

static void cut(Line *line, hb_font_t *asking, FT_Face face) {
    hb_unicode_funcs_t *unicode = hb_unicode_funcs_get_default();
    Piece *piece = NULL;
    for (uint32_t i = 0; i < line->count; i++) {
        uint32_t letter = line->letters[i];
        hb_script_t script = hb_unicode_script(unicode, letter);
        uint8_t last = piece ? piece->font : 0, font = 0;
        hb_codepoint_t glyph;
        if (script == HB_SCRIPT_INHERITED) font = last;
        else if (letter >= ' ' && !hb_font_get_nominal_glyph(asking, letter, &glyph)) font = font_for(letter, script, last, choices_for(asking, face));
        bool has_script = script != HB_SCRIPT_COMMON && script != HB_SCRIPT_INHERITED && script != HB_SCRIPT_UNKNOWN;
        bool changes_script = font && has_script && piece && piece->script && piece->script != script;
        if (!piece || piece->font != font || piece->level != line->levels[i] || changes_script) {
            piece = &line->pieces[line->piece_count++];
            *piece = (Piece){ .start = i, .font = font, .level = line->levels[i] };
        }
        if (has_script && !piece->script) piece->script = script;
        piece->count++;
    }
}

static void put_in_order(Piece *pieces, uint32_t count) {
    uint8_t highest = 0;
    for (uint32_t i = 0; i < count; i++) if (pieces[i].level > highest) highest = pieces[i].level;
    for (uint8_t level = highest; level > 0; level--) {
        for (uint32_t from = 0, to; from < count; from = to + 1) {
            for (to = from; to < count && pieces[to].level >= level; to++) {}
            for (uint32_t a = from, b = to; a + 1 < b; a++) {
                Piece moved = pieces[a];
                pieces[a] = pieces[--b];
                pieces[b] = moved;
            }
        }
    }
}

static int size_of(FT_Face face) { return (int)FT_MulFix(face->units_per_EM, face->size->metrics.y_scale); }

static void shape_pieces(const Line *line, hb_font_t *asking, FT_Face face, hb_buffer_t *buffer, const hb_feature_t *features, unsigned int feature_count) {
    static hb_buffer_t *part;
    if (!part) part = hb_buffer_create();
    hb_segment_properties_t whole;
    hb_buffer_get_segment_properties(buffer, &whole);
    hb_buffer_clear_contents(buffer);
    for (uint32_t i = 0; i < line->piece_count; i++) {
        Piece piece = line->pieces[i];
        hb_font_t *font = piece.font ? fonts[piece.font].shaper : asking;
        if (piece.font) hb_font_set_scale(font, size_of(face), size_of(face));
        hb_buffer_clear_contents(part);
        hb_buffer_set_cluster_level(part, hb_buffer_get_cluster_level(buffer));
        hb_buffer_add_codepoints(part, line->letters, (int)line->count, piece.start, (int)piece.count);
        hb_buffer_set_direction(part, piece.level & 1 ? HB_DIRECTION_RTL : HB_DIRECTION_LTR);
        hb_buffer_set_script(part, piece.script ? piece.script : whole.script);
        hb_buffer_set_language(part, whole.language);
        hb_shape_full(font, part, features, feature_count, NULL);
        unsigned int count;
        hb_glyph_info_t *glyphs = hb_buffer_get_glyph_infos(part, &count);
        for (unsigned int at = 0; at < count; at++) {
            glyphs[at].cluster = line->clusters[glyphs[at].cluster];
            if (glyphs[at].codepoint) glyphs[at].codepoint |= (uint32_t)piece.font << GLYPH_BITS;
        }
        hb_buffer_append(buffer, part, 0, count);
    }
    hb_buffer_set_segment_properties(buffer, &whole);
}

static bool lacks_letter(hb_buffer_t *buffer) {
    unsigned int count;
    const hb_glyph_info_t *glyphs = hb_buffer_get_glyph_infos(buffer, &count);
    for (unsigned int i = 0; i < count; i++) if (glyphs[i].codepoint == 0) return true;
    return false;
}

__attribute__((visibility("hidden")))
void hb_shape(hb_font_t *font, hb_buffer_t *buffer, const hb_feature_t *features, unsigned int feature_count) {
    Line line = { 0 };
    const hb_glyph_info_t *given = hb_buffer_get_glyph_infos(buffer, &line.count);
    FT_Face face = hb_ft_font_get_face(font);
    bool is_text = face && !FT_HAS_COLOR(face) && line.count > 0;
    void *room = is_text ? malloc(line.count * (sizeof(Piece) + 2 * sizeof(uint32_t) + 1)) : NULL;
    if (room) {
        line.pieces = room;
        line.letters = (uint32_t *)(line.pieces + line.count);
        line.clusters = line.letters + line.count;
        line.levels = (uint8_t *)(line.clusters + line.count);
        for (uint32_t i = 0; i < line.count; i++) {
            line.letters[i] = given[i].codepoint;
            line.clusters[i] = given[i].cluster;
        }
    }
    hb_shape_full(font, buffer, features, feature_count, NULL);
    if (!room) return;
    bool is_mixed = find_levels(line.letters, line.count, hb_buffer_get_direction(buffer) == HB_DIRECTION_RTL, line.levels);
    if (is_mixed || lacks_letter(buffer)) {
        pthread_mutex_lock(&lock);
        cut(&line, font, face);
        if (line.piece_count > 1 || line.pieces[0].font) {
            put_in_order(line.pieces, line.piece_count);
            shape_pieces(&line, font, face, buffer, features, feature_count);
        }
        pthread_mutex_unlock(&lock);
    }
    free(room);
}

typedef FT_Error Load(FT_Face face, FT_UInt glyph, FT_Int32 flags);
typedef void GetTransform(FT_Face face, FT_Matrix *matrix, FT_Vector *shift);

static FT_Error lend(Load *load, FT_Face face, FT_Face lender, FT_UInt glyph, FT_Int32 flags) {
    GetTransform *get_transform = (GetTransform *)dlsym(RTLD_DEFAULT, "FT_Get_Transform");
    FT_Matrix matrix = { 0x10000, 0, 0, 0x10000 };
    FT_Vector shift = { 0, 0 };
    if (get_transform) get_transform(face, &matrix, &shift);
    FT_Set_Transform(lender, &matrix, &shift);
    FT_Error error = FT_Set_Char_Size(lender, 0, size_of(face), 72, 72);
    if (!error) error = load(lender, glyph, flags | FT_LOAD_NO_BITMAP | FT_LOAD_RENDER);
    if (!error) error = load(face, 0, FT_LOAD_NO_BITMAP);
    if (error) return error;
    face->glyph->format = FT_GLYPH_FORMAT_BITMAP;
    face->glyph->bitmap = lender->glyph->bitmap;
    face->glyph->bitmap_left = lender->glyph->bitmap_left;
    face->glyph->bitmap_top = lender->glyph->bitmap_top;
    face->glyph->metrics = lender->glyph->metrics;
    face->glyph->advance = lender->glyph->advance;
    return 0;
}

__attribute__((visibility("hidden"))) FT_Error load_or_lend(FT_Face face, FT_UInt glyph, FT_Int32 flags) __asm__("FT_Load_Glyph");

FT_Error load_or_lend(FT_Face face, FT_UInt glyph, FT_Int32 flags) {
    static Load *load;
    if (!load) load = (Load *)dlsym(RTLD_NEXT, "FT_Load_Glyph");
    FT_UInt font = glyph >> GLYPH_BITS;
    if (font == 0 || font > MOST_FONTS) return load(face, glyph, flags);
    pthread_mutex_lock(&lock);
    FT_Face lender = fonts[font].shaper ? fonts[font].face : NULL;
    FT_Error error = lender ? lend(load, face, lender, glyph & 0xffff, flags) : load(face, glyph, flags);
    pthread_mutex_unlock(&lock);
    return error;
}
#endif
