const cases = [
  ["one tab stop, on the first day when today is taken", { unavailable: ["on:2026-10-01", "on:2026-10-16"] }, ["key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Shift+Tab", "key ArrowRight", "press 100,50", "press previous", "press next", "key Tab", "key Shift+Tab"]],
  ["arrows go by day and week, into other months", { defaultMonth: "2026-10" }, ["press day:26-10-30", "key ArrowRight", "key ArrowRight", "key ArrowUp", "key ArrowDown", "key Control+ArrowDown", "key Alt+ArrowDown", "key Shift+ArrowLeft"]],
  ["page keys go by month and year, home and end by week", { defaultMonth: "2026-10" }, ["press day:26-10-31", "key PageDown", "key End", "key Home", "key PageUp", "key Shift+PageDown", "key Shift+PageUp"]],
  ["right to left", { rtl: true }, ["press day:26-10-14", "key ArrowLeft", "key ArrowRight"]],
  ["one date", {}, ["activate day:26-10-16", "press day:26-10-20", "press day:26-10-20", "key ArrowRight", "key Enter", "key ArrowRight", "key Space", "press day:26-09-29", "key Shift+Tab", "key Tab", "move day:26-09-16", "down", "move 600,5", "up"]],
  ["a date that can be let go", { values: ["2026-10-20"], deselectable: true }, ["press day:26-10-20", "key Enter"]],
  ["it opens on the selected date", { values: ["2027-02-10"] }, ["press next", "press previous", "press previous", "key Tab", "key Tab"]],
  ["several dates", { mode: "multiple" }, ["press day:26-10-20", "press day:26-10-13", "press day:26-10-20", "press day:26-09-29"]],
  ["a range, from either end", { mode: "range" }, ["press day:26-10-20", "move day:26-10-23", "move day:26-10-18", "press day:26-10-18", "press day:26-10-22", "key ArrowDown", "key Enter", "press day:26-10-22", "key Escape", "key Escape"]],
  ["a range shows where it would end while the mouse is elsewhere", { mode: "range" }, ["press day:26-10-20", "key ArrowRight", "move day:26-10-23", "move 600,5"]],
  ["a range has its limits", { mode: "range", minDays: 2, maxDays: 5, unavailable: ["on:2026-10-22"] }, ["press day:26-10-19", "press day:26-10-19", "press day:26-10-23", "move day:26-10-20", "key Space", "press day:26-10-13", "press day:26-10-15"]],
  ["a range over days that are taken", { mode: "range", allowUnavailable: true, unavailable: ["on:2026-10-22"] }, ["press day:26-10-20", "press day:26-10-22", "press day:26-10-24"]],
  ["days that can't be picked", { unavailable: ["weekend", "between:2026-10-12:2026-10-14", "before:2026-09-29", "after:2026-10-28"] }, ["press day:26-10-13", "key Enter", "key ArrowRight", "press day:26-09-28"]],
  ["the first and the last date", { min: "2026-10-10", max: "2026-11-20" }, ["press day:26-10-12", "press day:26-10-05", "key ArrowUp", "key PageUp", "press next", "press next", "press day:26-11-18", "key ArrowDown", "press day:26-12-01"]],
  ["it opens on the first date that can be picked", { min: "2026-12-03", unavailable: ["on:2026-12-03"] }, ["key Tab", "key Tab", "key Tab", "key Tab"]],
  ["read only", { readOnly: true }, ["press day:26-10-20", "key Enter", "press day:26-09-29"]],
  ["disabled", { disabled: true }, ["key Tab", "key Tab", "key Tab", "key Tab", "press day:26-10-20", "press next", "press day:26-09-29"]],
  ["two months", { months: 2, pageBy: "page" }, ["press day:26-11-30", "key ArrowRight", "press previous", "press day:26-12-02", "press day:26-09-29"]],
  ["two months, one at a time", { months: 2 }, ["press day:26-11-10", "next", "key PageDown", "key PageDown", "key PageUp", "key PageUp"]],
  ["other weeks and names", { defaultMonth: "2026-02", months: 3, weekStartsOn: 1, weekdayFormat: "two-letter", monthFormat: "short", fixedWeeks: true, showOutsideDays: false }, ["press next"]],
  ["the shortest names", { defaultMonth: "2026-12", months: 2, weekStartsOn: 1, weekdayFormat: "narrow", monthFormat: "narrow" }, ["press next"]],
  ["weekdays in full", { weekdayFormat: "long" }, ["press previous"]],
  ["choosing a month and a year", { selects: true, min: "2025-03-10", max: "2028-05-20" }, ["month 2", "year 2025", "year 2028", "month 5"]],
  ["choosing a year without limits", { selects: true }, ["year 2016"]],
  ["your code moves focus", { max: "2027-01-10" }, ["focus 2026-12-25", "focus 2027-03-01"]],
  ["your code selects", { mode: "range", values: ["2026-10-05", "2026-10-07"], max: "2026-10-30", maxDays: 5 }, ["select 2026-10-20,2026-10-22", "select 2026-10-20,2026-10-29", "select 2026-10-29,2026-10-31", "select 2026-10-20", "press day:26-10-12", "select 2026-10-20,2026-10-21", "key Escape", "select "]],
  ["a refused move", { refuse: ["focus"] }, ["key Tab", "key Tab", "key Tab", "key Tab", "key ArrowRight", "key PageDown", "press day:26-10-20", "press day:26-09-29"]],
  ["a refused month", { refuse: ["month"] }, ["press day:26-10-31", "key ArrowRight", "press next", "press day:26-09-29"]],
  ["a refused end", { mode: "range", refuse: ["start none item-press"] }, ["press day:26-10-20", "press day:26-10-22", "key Escape"]],
]

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const days = ["26-09-29", "26-10-01", "26-10-10", "26-10-16", "26-10-20", "26-10-23", "26-10-31", "26-11-05", "26-11-17", "26-12-02"]
const keys = [
  ...["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "ArrowDown", "Home", "End", "PageUp", "PageDown", "Shift+PageDown", "Enter", "Enter", "Space", "Escape"].map((key) => [`key ${key}`]),
  ["key Tab", "key Shift+Tab"], ["key Shift+Tab", "key Tab"],
]
const presses = ["previous", "next", ...days.map((day) => `day:${day}`)].map((part) => [`press ${part}`, "move 600,5"])
const previews = days.map((day) => [`move day:${day}`])

function walk(seed) {
  const next = random(seed)
  const pick = (list) => list[Math.floor(next() * list.length)]
  const settings = { months: pick([1, 1, 2, 3]), pageBy: pick(["month", "page"]) }
  const mode = pick([undefined, "multiple", "range", "range"])
  if (mode) settings.mode = mode
  if (mode === "range" && next() < 0.5) Object.assign(settings, { minDays: 2, maxDays: 12 })
  if (mode === "range") settings.showOutsideDays = false
  if (next() < 0.3) settings.min = "2026-10-08"
  if (next() < 0.3) settings.max = "2026-12-10"
  if (next() < 0.4) settings.unavailable = ["weekend", "on:2026-10-22"]
  if (next() < 0.2) settings.fixedWeeks = true
  if (next() < 0.2) settings.weekStartsOn = 1
  if (next() < 0.2) settings.deselectable = true
  if (next() < 0.1) settings.readOnly = true
  const steps = ["press next", "press previous", "move 600,5"]
  while (steps.length < 35) steps.push(...pick(pick([keys, keys, presses, previews])))
  return [`walk ${seed}`, settings, steps]
}

const style = `
  button { position: absolute; top: 0; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=before] { left: 0; }
  [data-part=previous] { left: 40px; }
  [data-part=next] { left: 80px; }
  [data-part=after] { left: 120px; }
  h2 { position: absolute; left: 160px; top: 0; margin: 0; font-size: 13px; }
  .grids { position: absolute; left: 0; top: 40px; display: flex; }
  table { border-collapse: collapse; table-layout: fixed; width: 210px; }
  th, td { width: 30px; height: 30px; padding: 0; overflow: hidden; }
  select { position: absolute; top: 440px; }
`

export default { cases, style, walk }
