#include "desk.h"

enum { LIGHT = 1, DARK = 2, FEWER_ANIMATIONS = 4 };

void sinew_mac_wake(void) {
    NSEvent *wake = [NSEvent otherEventWithType:NSEventTypeApplicationDefined location:NSZeroPoint modifierFlags:0 timestamp:0 windowNumber:0 context:nil subtype:0 data1:0 data2:0];
    [NSApp postEvent:wake atStart:NO];
}

@interface SinewSettings : NSObject
@end

@implementation SinewSettings
- (void)observeValueForKeyPath:(NSString *)path ofObject:(id)object change:(NSDictionary *)change context:(void *)context {
    (void)path; (void)object; (void)change; (void)context;
    sinew_mac_wake();
}
- (void)optionsChanged:(NSNotification *)notification {
    (void)notification;
    sinew_mac_wake();
}
@end

uint32_t sinew_mac_answers(void) {
    static SinewSettings *settings;
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        NSWorkspace *desktop = NSWorkspace.sharedWorkspace;
        if (!settings) {
            settings = [SinewSettings new];
            [app addObserver:settings forKeyPath:@"effectiveAppearance" options:0 context:NULL];
            [desktop.notificationCenter addObserver:settings selector:@selector(optionsChanged:) name:NSWorkspaceAccessibilityDisplayOptionsDidChangeNotification object:nil];
        }
        NSAppearanceName scheme = [app.effectiveAppearance bestMatchFromAppearancesWithNames:@[NSAppearanceNameAqua, NSAppearanceNameDarkAqua]];
        uint32_t answers = [scheme isEqualToString:NSAppearanceNameDarkAqua] ? DARK : LIGHT;
        return answers | (desktop.accessibilityDisplayShouldReduceMotion ? FEWER_ANIMATIONS : 0);
    }
}

float sinew_mac_title_bar(uint64_t host) {
    @autoreleasepool {
        NSWindow *window = (__bridge NSWindow *)blood_mac_nswindow(host);
        if (!window || window.styleMask & NSWindowStyleMaskFullScreen) return 0.0f;
        return (float)(NSHeight(window.frame) - NSMaxY(window.contentLayoutRect));
    }
}
