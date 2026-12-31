#include "desk.h"
#include "../unicode/patterns.h"

static void add(NSMutableData *all, NSString *text) {
    const char *bytes = (text ?: @"").UTF8String;
    [all appendBytes:bytes length:strlen(bytes) + 1];
}

static NSString *picture_of(NSString *pattern) {
    NSMutableData *out = [NSMutableData dataWithLength:strlen(pattern.UTF8String) * 4 + 1];
    sinew_picture_of(pattern.UTF8String, out.mutableBytes);
    return @((const char *)out.bytes);
}

static NSNumberFormatter *numbers_in(NSLocale *locale, NSNumberFormatterStyle style) {
    NSNumberFormatter *numbers = [NSNumberFormatter new];
    numbers.locale = locale;
    numbers.numberStyle = style;
    return numbers;
}

static NSDateFormatter *dates_in(NSLocale *locale, NSCalendar *calendar, NSDateFormatterStyle date, NSDateFormatterStyle time) {
    NSDateFormatter *dates = [NSDateFormatter new];
    dates.locale = locale;
    dates.calendar = calendar;
    dates.dateStyle = date;
    dates.timeStyle = time;
    return dates;
}

static NSString *between_date_and_time(NSLocale *locale, NSCalendar *calendar) {
    NSString *both = dates_in(locale, calendar, NSDateFormatterShortStyle, NSDateFormatterShortStyle).dateFormat;
    NSString *date = dates_in(locale, calendar, NSDateFormatterShortStyle, NSDateFormatterNoStyle).dateFormat;
    NSString *time = dates_in(locale, calendar, NSDateFormatterNoStyle, NSDateFormatterShortStyle).dateFormat;
    bool is_joined = [both hasPrefix:date] && [both hasSuffix:time] && both.length >= date.length + time.length;
    return is_joined ? [both substringWithRange:NSMakeRange(date.length, both.length - date.length - time.length)] : @" ";
}

static NSArray<NSString *> *monday_first(NSArray<NSString *> *names) {
    return [[names subarrayWithRange:NSMakeRange(1, 6)] arrayByAddingObject:names[0]];
}

static NSString *unit_name(NSCalendar *calendar, NSCalendarUnit unit, NSString *letter) {
    NSString *pattern = [NSDateFormatter dateFormatFromTemplate:letter options:0 locale:calendar.locale];
    unichar sign = [pattern characterAtIndex:pattern.length - 1];
    if (sign >= 0x3000) return [NSString stringWithCharacters:&sign length:1];
    NSDateComponents *one = [NSDateComponents new];
    [one setValue:1 forComponent:unit];
    NSDateComponentsFormatter *amounts = [NSDateComponentsFormatter new];
    amounts.calendar = calendar;
    amounts.unitsStyle = NSDateComponentsFormatterUnitsStyleFull;
    amounts.allowedUnits = unit;
    NSMutableCharacterSet *number = [NSMutableCharacterSet decimalDigitCharacterSet];
    [number formUnionWithCharacterSet:NSCharacterSet.whitespaceCharacterSet];
    return [[amounts stringFromDateComponents:one] stringByTrimmingCharactersInSet:number];
}

static NSString *tag_of(NSLocale *locale) {
    NSMutableArray *words = [NSMutableArray arrayWithObject:locale.languageCode];
    if (locale.scriptCode) [words addObject:locale.scriptCode];
    if (locale.countryCode) [words addObject:locale.countryCode];
    return [words componentsJoinedByString:@"-"];
}

static NSData *describe(NSLocale *locale, NSUInteger first_weekday, NSString *own_date) {
    NSMutableData *all = [NSMutableData data];
    NSCalendar *calendar = [NSCalendar calendarWithIdentifier:NSCalendarIdentifierGregorian];
    calendar.locale = locale;
    bool is_right_to_left = [NSLocale characterDirectionForLanguage:locale.languageCode] == NSLocaleLanguageDirectionRightToLeft;
    NSLocale *numbers_locale = is_right_to_left ? [NSLocale localeWithLocaleIdentifier:[tag_of(locale) stringByAppendingString:@"@numbers=latn"]] : locale;
    NSNumberFormatter *numbers = numbers_in(numbers_locale, NSNumberFormatterDecimalStyle);
    NSNumberFormatter *digits = numbers_in(numbers_locale, NSNumberFormatterNoStyle);
    NSMutableString *all_digits = [NSMutableString string];
    for (int i = 0; i < 10; i++) [all_digits appendString:[digits stringFromNumber:@(i)]];

    add(all, tag_of(locale));
    add(all, is_right_to_left ? @"right" : @"left");
    add(all, [NSString stringWithFormat:@"%lu", (unsigned long)(first_weekday + 5) % 7]);
    add(all, numbers.decimalSeparator);
    add(all, numbers.groupingSeparator);
    add(all, [numbers.positiveFormat containsString:@"#,##,##0"] ? @"2" : @"3");
    add(all, all_digits);
    add(all, @(sinew_sign_place(numbers_in(numbers_locale, NSNumberFormatterPercentStyle).positiveFormat.UTF8String, "%")));
    add(all, @(sinew_sign_place(numbers_in(numbers_locale, NSNumberFormatterCurrencyStyle).positiveFormat.UTF8String, "\u00a4")));
    add(all, picture_of(own_date ?: [NSDateFormatter dateFormatFromTemplate:@"yMd" options:0 locale:locale]));
    for (NSString *asked in @[@"yMMMMEEEEd", @"yMMMM", @"jms"]) add(all, picture_of([NSDateFormatter dateFormatFromTemplate:asked options:0 locale:locale]));
    add(all, between_date_and_time(locale, calendar));
    add(all, calendar.AMSymbol);
    add(all, calendar.PMSymbol);
    NSArray<NSArray<NSString *> *> *names = @[
        calendar.standaloneMonthSymbols, calendar.shortStandaloneMonthSymbols, calendar.monthSymbols, calendar.shortMonthSymbols,
        monday_first(calendar.standaloneWeekdaySymbols), monday_first(calendar.shortStandaloneWeekdaySymbols), monday_first(calendar.veryShortStandaloneWeekdaySymbols),
    ];
    for (NSArray<NSString *> *some in names) for (NSString *name in some) add(all, name);
    static const struct { NSCalendarUnit unit; char letter[2]; } units[] = {
        { NSCalendarUnitYear, "y" }, { NSCalendarUnitMonth, "M" }, { NSCalendarUnitDay, "d" }, { NSCalendarUnitHour, "H" }, { NSCalendarUnitMinute, "m" }, { NSCalendarUnitSecond, "s" },
    };
    for (size_t i = 0; i < sizeof units / sizeof *units; i++) add(all, unit_name(calendar, units[i].unit, @(units[i].letter)));
    add(all, [NSString stringWithFormat:@"%@/%@", calendar.AMSymbol, calendar.PMSymbol]);
    return all;
}

uint64_t sinew_mac_language(const uint8_t *tag, uint64_t tag_size, uint8_t *out, uint64_t room) {
    @autoreleasepool {
        NSData *all;
        if (tag_size == 0) {
            all = describe(NSLocale.autoupdatingCurrentLocale, NSCalendar.currentCalendar.firstWeekday, [NSUserDefaults.standardUserDefaults dictionaryForKey:@"AppleICUDateFormatStrings"][@"1"]);
        } else {
            NSLocale *asked = [NSLocale localeWithLocaleIdentifier:[[NSString alloc] initWithBytes:tag length:tag_size encoding:NSUTF8StringEncoding]];
            all = describe(asked, [[asked objectForKey:NSLocaleCalendar] firstWeekday], nil);
        }
        if (all.length <= room) memcpy(out, all.bytes, all.length);
        return all.length;
    }
}
