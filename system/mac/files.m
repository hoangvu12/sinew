#include "desk.h"

enum { COPIED_PATHS = 1, COPIED_PICTURE = 2, COPIED_TEXT = 4 };
enum { NO_DRAG, DRAGGED_OVER, DROPPED };

typedef struct { float x, y, w, h, takes; } Zone;

static Zone zones[256];
static size_t zone_count;
static uint32_t state = NO_DRAG;
static uint32_t turn;
static float at_x, at_y;
static NSData *paths;

static void change_state(uint32_t next) {
    state = next;
    sinew_mac_wake();
}

static NSData *paths_on(NSPasteboard *board) {
    NSMutableData *found = [NSMutableData data];
    for (NSURL *url in [board readObjectsForClasses:@[NSURL.class] options:@{ NSPasteboardURLReadingFileURLsOnlyKey: @YES }]) {
        const char *path = url.filePathURL.fileSystemRepresentation;
        if (path) [found appendBytes:path length:strlen(path) + 1];
    }
    return found;
}

@interface SinewDropView : NSView
@end

@implementation SinewDropView
- (BOOL)isFlipped { return YES; }
- (NSView *)hitTest:(NSPoint)point {
    (void)point;
    return nil;
}
- (NSDragOperation)operationFor:(id<NSDraggingInfo>)drag {
    NSPoint point = [self convertPoint:drag.draggingLocation fromView:nil];
    at_x = (float)point.x;
    at_y = (float)point.y;
    bool takes = false;
    for (size_t i = 0; i < zone_count; i++) {
        Zone zone = zones[i];
        if (at_x >= zone.x && at_y >= zone.y && at_x < zone.x + zone.w && at_y < zone.y + zone.h) takes = zone.takes != 0.0f;
    }
    if (!takes) return NSDragOperationNone;
    NSDragOperation offered = drag.draggingSourceOperationMask;
    return offered & NSDragOperationCopy ? NSDragOperationCopy : offered & NSDragOperationGeneric;
}
- (NSDragOperation)draggingEntered:(id<NSDraggingInfo>)drag {
    paths = paths_on(drag.draggingPasteboard);
    if (paths.length == 0) return NSDragOperationNone;
    turn++;
    NSDragOperation operation = [self operationFor:drag];
    change_state(DRAGGED_OVER);
    return operation;
}
- (NSDragOperation)draggingUpdated:(id<NSDraggingInfo>)drag {
    if (state != DRAGGED_OVER) return NSDragOperationNone;
    float x = at_x, y = at_y;
    NSDragOperation operation = [self operationFor:drag];
    if (x != at_x || y != at_y) sinew_mac_wake();
    return operation;
}
- (void)draggingExited:(id<NSDraggingInfo>)drag {
    (void)drag;
    if (state == DRAGGED_OVER) change_state(NO_DRAG);
}
- (BOOL)performDragOperation:(id<NSDraggingInfo>)drag {
    if (state != DRAGGED_OVER || [self operationFor:drag] == NSDragOperationNone) return NO;
    change_state(DROPPED);
    return YES;
}
- (void)draggingEnded:(id<NSDraggingInfo>)drag {
    (void)drag;
    if (state == DRAGGED_OVER) change_state(NO_DRAG);
}
@end

static void follow_window(uint64_t host) {
    static __weak NSView *followed;
    NSView *content = ((__bridge NSWindow *)blood_mac_nswindow(host)).contentView;
    if (!content || content == followed) return;
    SinewDropView *view = [[SinewDropView alloc] initWithFrame:content.bounds];
    view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    [view registerForDraggedTypes:@[NSPasteboardTypeFileURL]];
    [content addSubview:view];
    followed = content;
}

uint32_t sinew_mac_file_drag(uint64_t host, const float *sides, uint64_t count, float *place, uint32_t *drag) {
    if (count > 0) @autoreleasepool { follow_window(host); }
    zone_count = count / 5 < 256 ? (size_t)(count / 5) : 256;
    memcpy(zones, sides, zone_count * sizeof(Zone));
    uint32_t told = state;
    place[0] = at_x;
    place[1] = at_y;
    *drag = turn;
    if (state == DROPPED) state = NO_DRAG;
    return told;
}

uint64_t sinew_mac_file_drag_paths(uint8_t *out, uint64_t room) {
    if (room >= paths.length) [paths getBytes:out length:paths.length];
    return paths.length;
}

uint32_t sinew_mac_copied(void) {
    static NSInteger seen = -1;
    static uint32_t copied;
    @autoreleasepool {
        NSPasteboard *board = NSPasteboard.generalPasteboard;
        if (board.changeCount != seen) {
            seen = board.changeCount;
            NSArray *types = board.types;
            copied = ([types containsObject:NSPasteboardTypeFileURL] ? COPIED_PATHS : 0)
                | ([types containsObject:NSPasteboardTypePNG] || [types containsObject:NSPasteboardTypeTIFF] ? COPIED_PICTURE : 0)
                | ([types containsObject:NSPasteboardTypeString] ? COPIED_TEXT : 0);
        }
    }
    return copied;
}
