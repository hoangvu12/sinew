const cases = [
  ["whole stars", {}, ["key Tab", "key Tab", "key ArrowRight", "key ArrowDown", "key End", "key ArrowLeft", "key ArrowLeft", "key Tab", "key Shift+Tab", "press star:5", "key ArrowRight", "move after"]],
  ["half stars", { step: 0.5, defaultValue: 2.5 }, ["move star:4.5", "move star:1", "move after", "press star:3.5", "press star:3.5"]],
  ["cleared by a press", { deselectable: true, loop: true, defaultValue: 5, previewOnHover: false }, ["press star:5", "press star:2", "key Space", "key Space", "press star:5", "key ArrowRight"]],
  ["read-only", { readOnly: true, defaultValue: 3.7 }, ["key Tab", "key Tab", "move 100,34"]],
  ["disabled", { disabled: true, defaultValue: 2 }, ["press star:4"]],
]

const style = `
  button[data-part=before], button[data-part=after] { display: block; width: 60px; height: 24px; padding: 0; border: 0; }
  [data-star] { display: inline-block; width: 40px; height: 24px; }
  [data-star] > * { display: block; }
  [role=radiogroup], [role=img] { display: flex; width: max-content; }
`

export default { cases, style }
