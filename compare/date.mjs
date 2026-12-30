import { firstDayOfWeek, formatDate, formatDateRange, datePattern, monthGrid, parseDate } from "./ui-sdk/packages/core/src/foundation/date/date"

const tags = { us: "en-US", uk: "en-GB", ca: "en-CA" }
const styles = {
  numeric: { year: "numeric", month: "2-digit", day: "2-digit" },
  medium: { year: "numeric", month: "short", day: "numeric" },
  long: undefined,
  month: { year: "numeric", month: "long" },
}
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export default {
  table: {
    read: {
      answer: (text, place) => parseDate(text, tags[place], { referenceDate: "2026-12-30" }) ?? "-",
      rows: [
        ["10/16/2026", "us"], ["16.10.26", "uk"], ["2026/10/16", "ca"], ["2026-10-16", "us"], ["10162026", "us"], ["161026", "uk"], ["20261016", "ca"],
        ["10/16", "us"], ["10-16", "ca"], ["16 Oct 2026", "us"], ["Fri, October 16, 2026", "us"], ["octo 16", "us"], ["2026 Oct 16", "ca"], ["16oct26", "uk"],
        ["1/2/46", "us"], ["1/2/47", "us"], ["１０／１６／２０２６", "us"], ["2/29/2026", "us"], ["2/29/2028", "us"], ["13/1/2026", "us"], ["ju 5", "us"],
        ["10/16/2026 noon", "us"], ["1/2/3/4", "us"], ["12", "us"], ["", "us"],
      ],
    },
    write: {
      answer: (date, style, place) => formatDate(date, tags[place], styles[style]),
      rows: [["2026-10-06", "numeric", "us"], ["2026-10-06", "numeric", "ca"], ["2026-10-06", "medium", "us"], ["2026-10-06", "medium", "uk"], ["2026-10-06", "long", "us"], ["2026-10-06", "long", "uk"], ["2026-10-06", "month", "us"]],
    },
    range: {
      answer: (start, end, place) => formatDateRange(start, end, tags[place]),
      rows: [
        ["2026-10-16", "2026-10-20", "us"], ["2026-10-16", "2026-10-20", "uk"], ["2026-10-16", "2026-11-02", "us"], ["2026-10-16", "2026-11-02", "uk"],
        ["2026-12-30", "2027-01-02", "us"], ["2026-10-16", "2026-10-16", "us"],
      ],
    },
    hint: { answer: (place) => datePattern(tags[place]).placeholder, rows: [["us"], ["uk"], ["ca"]] },
    grid: {
      answer: (month, start, weeks) => {
        const grid = monthGrid(month, { weekStartsOn: days.indexOf(start), fixedWeeks: weeks === "six" })
        return `${grid.length} weeks, ${grid[0][0]} to ${grid.at(-1)[6]}`
      },
      rows: [["2026-10-16", "Sun", "six"], ["2026-10-16", "Mon", "fit"], ["2026-02-10", "Sun", "fit"], ["2024-02-10", "Sat", "fit"]],
    },
    starts: { answer: (tag) => days[firstDayOfWeek(tag)], rows: [["en-US"], ["en-GB"], ["en"], ["de"], ["ar"], ["ar-SA"], ["zh-Hant-TW"], ["dv-MV"]] },
  },
}
