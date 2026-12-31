const cases = [
  ["picking a date", {}, ["press trigger", "key ArrowRight", "key Enter", "key Enter", "press day:26-10-22", "press trigger", "press day:26-10-22", "press trigger", "press trigger"]],
  ["it stays open after a pick", { values: ["2026-10-20"], closeOnSelect: false }, ["press 150,72", "type x", "press trigger", "press day:26-10-22", "press day:26-10-20", "press preset"]],
  ["the keyboard opens it from the field", { values: ["2026-10-20"] }, ["press before", "key Tab", "key Alt+ArrowDown", "key ArrowDown", "key Escape", "key Enter", "key Tab", "key Escape"]],
  ["a press beside it", {}, ["press trigger", "press next", "press 500,400", "press trigger", "press field", "key ArrowDown"]],
  ["without a date it opens on its first month", { defaultMonth: "2027-03" }, ["press trigger", "press next", "press 500,400", "press trigger"]],
  ["without a date it opens on the first month that can be picked", { min: "2027-01-10" }, ["press trigger", "key Escape", "press field", "type 1/9/27", "key Enter"]],
  ["clearing", { values: ["2026-10-20"] }, ["press clear", "type x", "press clear", "press before"]],
  ["read only", { readOnly: true, values: ["2026-10-20"] }, ["press field", "type x", "press clear", "press trigger", "press day:26-10-22", "press preset"]],
  ["disabled", { disabled: true, values: ["2026-10-20"] }, ["press field", "press trigger", "press before", "key Tab"]],
  ["a selected date that can't be picked", { values: ["2026-10-20"], max: "2026-09-15" }, ["press trigger"]],
  ["your code selects", { values: ["2026-10-20"], max: "2027-01-10" }, ["press 150,72", "type x", "select 2026-12-01", "select 2027-02-01", "press trigger", "press 500,400", "select "]],
  ["your code writes the dates", { mode: "range", values: ["2026-10-05", "2026-10-07"] }, ["press before", "key Tab", "type x", "key Tab", "give 2026-10-20,2026-10-23", "key Backspace"]],
  ["the form goes back", { values: ["2026-10-20"] }, ["press 150,72", "type x", "key Enter", "reset"]],
  ["both ends typed", { mode: "range" }, ["press field", "type x", "key Enter", "key Backspace", "type 10/20/26", "key Tab", "type 10/18/26", "key Enter", "key Backspace", "key Backspace", "type 26", "type 9", "key Enter", "press before", "send form"]],
  ["one end typed again", { mode: "range", values: ["2026-10-20", "2026-10-23"], maxDays: 4 }, ["press before", "key Tab", "type 11/1/26", "key Tab", "type 11/5/26", "key Enter", "key Backspace", "key Backspace", "key Backspace", "key Backspace", "type 4/26", "key Enter"]],
  ["one end emptied", { mode: "range", values: ["2026-10-20", "2026-10-23"] }, ["press before", "key Tab", "key Backspace", "key Enter", "press before", "press trigger", "key Escape", "press end", "key Tab", "key Shift+Tab", "key Backspace", "key Enter", "press trigger", "press day:26-10-22"]],
  ["a range's preset", { mode: "range" }, ["press trigger", "press day:26-10-22", "press preset", "press trigger", "press day:26-10-22", "press clear"]],
  ["a refused date", { values: ["2026-10-20"], refuse: ["value"] }, ["press 150,72", "type x", "select 2026-10-21", "press trigger", "press day:26-10-22", "press preset", "press before", "key Tab", "type 11/3/26", "key Enter"]],
  ["a month that may not turn", { refuse: ["month"] }, ["press field", "type 12/3/26", "key Enter", "press trigger", "press next"]],
  ["a screen reader presses the button", {}, ["activate trigger"]],
  ["its field goes away", {}, ["press trigger", "gone field"]],
]

const style = `
  button, input { position: absolute; padding: 0; margin: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { right: 0; bottom: 0; }
  [data-part=field], [data-part=end] { top: 60px; width: 120px; height: 24px; }
  [data-part=field] { left: 40px; }
  [data-part=end] { left: 180px; }
  [data-part=clear] { left: 320px; top: 60px; }
  [data-part=trigger] { left: 360px; top: 60px; }
  [data-part=hint] { position: absolute; left: 400px; top: 60px; }
  [data-part=popup] { width: 420px; height: 270px; padding: 0; border: 0; }
  [data-part=previous] { left: 0; top: 0; }
  [data-part=next] { left: 40px; top: 0; }
  [data-part=preset] { left: 80px; top: 0; }
  h2 { position: absolute; left: 160px; top: 0; margin: 0; font-size: 13px; }
  .grids { position: absolute; left: 0; top: 40px; display: flex; }
  table { border-collapse: collapse; table-layout: fixed; width: 210px; }
  th, td { width: 30px; height: 30px; padding: 0; overflow: hidden; }
`

export default { cases, style }
