import { firstDayOfWeek, formatDate, formatDateRange, datePattern, monthGrid, monthNames, parseDate, weekdayNames } from "./ui-sdk/packages/core/src/foundation/date/date"
const tags = { us: "en-US", uk: "en-GB", ca: "en-CA", de: "de-DE", ja: "ja-JP", ar: "ar-EG", vi: "vi-VN", windows: "vi-VN", cs: "cs-CZ" }
const styles = {
  numeric: { year: "numeric", month: "2-digit", day: "2-digit" },
  medium: { year: "numeric", month: "short", day: "numeric" },
  long: undefined,
  month: { year: "numeric", month: "long" },
}
const everyDay = Array.from({ length: 365 }, (_, day) => new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10))
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
export default {
  table: {
    read: {
      answer: (text, place) => parseDate(text, tags[place], { referenceDate: "2026-12-30" }) ?? "-",
      rows: [
        ["10/16/2026", "us"], ["16.10.26", "uk"], ["2026-10-16", "us"], ["20261016", "ca"],
        ["10-16", "ca"], ["Fri, October 16, 2026", "us"], ["octo 16", "us"], ["2026 Oct 16", "ca"], ["16oct26", "uk"],
        ["1/2/46", "us"], ["1/2/47", "us"], ["１０／１６／２０２６", "us"], ["2/29/2026", "us"], ["13/1/2026", "us"], ["au 5", "us"],
        ["10/16/2026 noon", "us"], ["16. červen 2026", "cs"], ["5 thán 2026", "vi"], ["5 tháng 7, 2026 Chủ Nhật", "windows"],
        ["12", "us"], ["", "us"],
      ],
    },
    write: {
      answer: (date, style, place) => formatDate(date, tags[place], styles[style]),
      rows: [["2026-10-06", "numeric", "ca"], ["2026-10-06", "long", "us"], ["2026-10-06", "long", "uk"], ["2026-10-06", "month", "us"],
        ["2026-10-06", "medium", "ja"], ["2026-10-06", "long", "ar"]],
    },
    range: {
      answer: (start, end, place) => formatDateRange(start, end, tags[place]),
      rows: [
        ["2026-10-16", "2026-10-20", "us"], ["2026-10-16", "2026-10-20", "uk"], ["2026-10-16", "2026-11-02", "uk"],
        ["2026-12-30", "2027-01-02", "us"], ["2026-10-16", "2026-10-16", "us"], ["2026-10-16", "2026-10-20", "de"],
      ],
    },
    hint: { answer: (place) => datePattern(tags[place]).placeholder, rows: [["us"], ["uk"], ["ca"], ["de"], ["ja"]] },
    back: {
      answer: (place) => everyDay.filter((date) => ["long", "medium"].some((style) => parseDate(formatDate(date, tags[place], styles[style]), tags[place], { referenceDate: "2026-12-30" }) !== date)).join(" ") || "every day",
      rows: [["de"], ["ja"], ["ar"], ["vi"], ["windows"]],
    },
    week: { answer: (width, place) => weekdayNames(tags[place], width, 1).join(" "), rows: [["narrow", "de"], ["narrow", "ar"], ["two-letter", "us"], ["two-letter", "vi"]] },
    year: { answer: (width, place) => monthNames(tags[place], width).join(" "), rows: [["narrow", "ja"], ["narrow", "us"]] },
    grid: {
      answer: (month, start, weeks) => {
        const grid = monthGrid(month, { weekStartsOn: days.indexOf(start), fixedWeeks: weeks === "six" })
        return `${grid.length} weeks, ${grid[0][0]} to ${grid.at(-1)[6]}`
      },
      rows: [["2026-10-16", "Sun", "six"], ["2026-10-16", "Mon", "fit"], ["2026-02-10", "Sun", "fit"], ["2024-02-10", "Sat", "fit"]],
    },
    starts: { answer: (tag) => days[firstDayOfWeek(tag)], rows: [["en-GB"], ["en"], ["ar"], ["dv-MV"]] },
  },
}
