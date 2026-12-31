#include <windows.h>
#include <ole2.h>
#include <shellapi.h>
#include <shlobj.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>

void *blood_win_hwnd_for_host(uint64_t host);

enum { NO_DRAG, DRAGGED_OVER, DROPPED };

typedef struct { float x, y, w, h, takes; } Zone;

static HWND window;
static IDropTargetHelper *picture;
static Zone zones[256];
static size_t zone_count;
static uint32_t state = NO_DRAG;
static uint32_t turn;
static float at_x, at_y;
static char *paths;
static size_t paths_size;

static void forget_paths(void) {
    free(paths);
    paths = NULL;
    paths_size = 0;
}

static void change_state(uint32_t next) {
    state = next;
    PostMessageW(window, WM_NULL, 0, 0);
}

static bool has_files(IDataObject *data) {
    FORMATETC format = { CF_HDROP, NULL, DVASPECT_CONTENT, -1, TYMED_HGLOBAL };
    return IDataObject_QueryGetData(data, &format) == S_OK;
}

static void read_paths(IDataObject *data) {
    forget_paths();
    FORMATETC format = { CF_HDROP, NULL, DVASPECT_CONTENT, -1, TYMED_HGLOBAL };
    STGMEDIUM medium;
    if (FAILED(IDataObject_GetData(data, &format, &medium))) return;
    HDROP drop = (HDROP)medium.hGlobal;
    UINT count = DragQueryFileW(drop, 0xffffffff, NULL, 0);
    for (UINT i = 0; i < count; i++) {
        UINT length = DragQueryFileW(drop, i, NULL, 0);
        wchar_t *wide = malloc((length + 1) * sizeof(wchar_t));
        if (!wide) break;
        DragQueryFileW(drop, i, wide, length + 1);
        int size = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, wide, -1, NULL, 0, NULL, NULL);
        char *longer = size > 0 ? realloc(paths, paths_size + (size_t)size) : NULL;
        if (longer) {
            paths = longer;
            WideCharToMultiByte(CP_UTF8, 0, wide, -1, paths + paths_size, size, NULL, NULL);
            paths_size += (size_t)size;
        }
        free(wide);
    }
    ReleaseStgMedium(&medium);
}

static DWORD effect_at(POINTL screen, DWORD allowed) {
    POINT point = { screen.x, screen.y };
    ScreenToClient(window, &point);
    float scale = (float)GetDpiForWindow(window) / 96.0f;
    at_x = (float)point.x / scale;
    at_y = (float)point.y / scale;
    bool takes = false;
    for (size_t i = 0; i < zone_count; i++) {
        Zone zone = zones[i];
        if (at_x >= zone.x && at_y >= zone.y && at_x < zone.x + zone.w && at_y < zone.y + zone.h) takes = zone.takes != 0.0f;
    }
    return takes ? allowed & DROPEFFECT_COPY : DROPEFFECT_NONE;
}

static HRESULT STDMETHODCALLTYPE query(IDropTarget *self, REFIID id, void **found) {
    if (IsEqualIID(id, &IID_IUnknown) || IsEqualIID(id, &IID_IDropTarget)) {
        *found = self;
        return S_OK;
    }
    *found = NULL;
    return E_NOINTERFACE;
}

static ULONG STDMETHODCALLTYPE keep(IDropTarget *self) { (void)self; return 1; }

static HRESULT STDMETHODCALLTYPE enter(IDropTarget *self, IDataObject *data, DWORD keys, POINTL screen, DWORD *effect) {
    (void)self; (void)keys;
    bool carries_files = has_files(data);
    *effect = carries_files ? effect_at(screen, *effect) : DROPEFFECT_NONE;
    POINT point = { screen.x, screen.y };
    if (picture) IDropTargetHelper_DragEnter(picture, window, data, &point, *effect);
    if (!carries_files) return S_OK;
    read_paths(data);
    turn++;
    change_state(DRAGGED_OVER);
    return S_OK;
}

static HRESULT STDMETHODCALLTYPE over(IDropTarget *self, DWORD keys, POINTL screen, DWORD *effect) {
    (void)self; (void)keys;
    float x = at_x, y = at_y;
    *effect = state == DRAGGED_OVER ? effect_at(screen, *effect) : DROPEFFECT_NONE;
    POINT point = { screen.x, screen.y };
    if (picture) IDropTargetHelper_DragOver(picture, &point, *effect);
    if (state == DRAGGED_OVER && (x != at_x || y != at_y)) change_state(DRAGGED_OVER);
    return S_OK;
}

static HRESULT STDMETHODCALLTYPE leave(IDropTarget *self) {
    (void)self;
    if (picture) IDropTargetHelper_DragLeave(picture);
    if (state == DRAGGED_OVER) change_state(NO_DRAG);
    return S_OK;
}

static HRESULT STDMETHODCALLTYPE drop(IDropTarget *self, IDataObject *data, DWORD keys, POINTL screen, DWORD *effect) {
    (void)self; (void)keys;
    *effect = state == DRAGGED_OVER ? effect_at(screen, *effect) : DROPEFFECT_NONE;
    POINT point = { screen.x, screen.y };
    if (picture) IDropTargetHelper_Drop(picture, data, &point, *effect);
    if (state == DRAGGED_OVER) change_state(*effect == DROPEFFECT_NONE ? NO_DRAG : DROPPED);
    return S_OK;
}

static IDropTargetVtbl methods = { query, keep, keep, enter, over, leave, drop };
static IDropTarget target = { &methods };

static void follow_window(uint64_t host) {
    HWND next = blood_win_hwnd_for_host(host);
    if (!next || next == window || FAILED(OleInitialize(NULL))) return;
    if (FAILED(RegisterDragDrop(next, &target))) return;
    window = next;
    if (!picture) CoCreateInstance(&CLSID_DragDropHelper, NULL, CLSCTX_INPROC_SERVER, &IID_IDropTargetHelper, (void **)&picture);
}

uint32_t sinew_win_file_drag(uint64_t host, const float *sides, uint64_t count, float *place, uint32_t *drag) {
    if (count > 0) follow_window(host);
    zone_count = count / 5 < 256 ? (size_t)(count / 5) : 256;
    for (size_t i = 0; i < zone_count; i++) zones[i] = (Zone){ sides[i * 5], sides[i * 5 + 1], sides[i * 5 + 2], sides[i * 5 + 3], sides[i * 5 + 4] };
    uint32_t told = state;
    place[0] = at_x;
    place[1] = at_y;
    *drag = turn;
    if (state == DROPPED) state = NO_DRAG;
    return told;
}

uint64_t sinew_win_file_drag_paths(uint8_t *out, uint64_t room) {
    if (out && room >= paths_size) for (size_t i = 0; i < paths_size; i++) out[i] = (uint8_t)paths[i];
    return paths_size;
}

uint32_t sinew_win_clipboard(void) {
    static UINT png;
    if (!png) png = RegisterClipboardFormatW(L"PNG");
    bool holds_files = IsClipboardFormatAvailable(CF_HDROP) || IsClipboardFormatAvailable(png);
    return (holds_files ? 1u : 0u) | (IsClipboardFormatAvailable(CF_UNICODETEXT) ? 2u : 0u);
}
