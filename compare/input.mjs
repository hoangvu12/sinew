const style = `
  button { position: absolute; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { right: 0; bottom: 0; }
  [data-part=group], [data-part=field]:not([data-part=group] *) { position: absolute; left: 40px; top: 100px; width: 200px; height: 32px; }
  [data-part=icon] { position: absolute; left: 0; top: 0; width: 32px; height: 32px; }
  [data-part=group] [data-part=field] { position: absolute; left: 32px; top: 0; width: 136px; height: 32px; padding: 0; border: 0; }
  [data-part=clear] { right: 0; top: 0; width: 32px; height: 32px; }
`

export default {
  style,
  cases: [
    ["typing and clearing", {}, ["press icon", "type ab c", "key ArrowLeft", "key Backspace", "press before", "press clear", "type x", "key Escape", "key Escape"]],
    ["a letter and a clear refused", { value: "abc", refuse: "x" }, ["press 190,116", "key Home", "key ArrowRight", "type x", "type b", "press clear"]],
    ["disabled", { value: "abc", disabled: true }, ["press field", "press icon", "key Tab"]],
    ["read-only", { value: "abc", readOnly: true }, ["press icon", "type x", "key Escape"]],
    ["without a clear button", { value: "abc", bare: true }, ["press 190,116", "key Escape", "key Tab", "key Shift+Tab", "type z"]],
  ],
}
