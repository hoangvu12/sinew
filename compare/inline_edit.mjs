const cases = [
  ["enter keeps the text", {}, ["press name", "key Enter", "type A", "key Enter", "key F2", "key End", "type s", "key Escape", "key Enter", "key Enter"]],
  ["typing starts over", {}, ["press price", "key Space", "key Control+c", "key Control+Enter", "type 5", "type 0", "key Tab", "type 7", "press name", "key Shift+Enter", "key Backspace", "key Shift+Enter"]],
  ["what is refused stays", {}, ["press name", "type x", "key Enter", "key Tab", "press after", "press rename", "press price", "type 7", "key Enter", "wait 500", "double price", "key Escape"]],
  ["a double press and a button", {}, ["press after", "double name", "type B", "press after", "press rename", "type C", "key Enter", "press rename", "key Escape", "double sku"]],
  ["several lines", { lines: true }, ["press name", "key Enter", "key End", "key Shift+Enter", "type B", "key Enter", "key F2", "type C", "key Escape", "type D", "key Shift+Enter", "key Tab"]],
  ["from code", {}, ["press name", "key Enter", "type D", "save", "type E", "stop", "save"]],
]

const style = `
  [data-part] { display: block; width: 200px; height: 30px; padding: 0; border: 0; }
`

export default { cases, style }
