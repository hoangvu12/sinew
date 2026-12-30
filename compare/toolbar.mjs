const right = "key ArrowRight"
const left = "key ArrowLeft"

const cases = [
  ["arrows go through buttons, segments and a field", {}, ["key Tab", "key Tab", "key Enter", right, "key Enter", "press italic", right, "key Space", right, "key Enter", right, left, "key Home", right, "key End", right, left, left, left, left, right, right, "key Home", right, "key Shift+ArrowRight", "key End", right, right, "key Tab", "key Shift+Tab", left, "key Tab", "focus"]],
  ["disabled, from top to bottom", { orientation: "vertical", disabled: true, loop: false }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowUp", "key Enter", "key ArrowDown", "key ArrowDown", "key Space", "key End", "press bold"]],
]

const style = `
  [data-part] { width: 60px; height: 24px; padding: 0; border: 0; }
  [data-part=bar] { display: flex; width: 640px; }
`

export default { cases, style }
