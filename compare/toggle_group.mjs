const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=before] { left: 20px; }
  [data-part=left] { left: 100px; }
  [data-part=center] { left: 180px; }
  [data-part=right] { left: 260px; }
  [data-part=after] { left: 340px; }
`

const cases = [
  ["one at a time, and a second press lets it go", {}, ["press left", "key ArrowRight", "key Enter", "key Space", "key ArrowLeft", "key ArrowLeft", "key ArrowRight", "key Shift+ArrowRight"]],
  ["several, in the order of the items", { multiple: true }, ["press right", "press left", "press right"]],
  ["one always stays pressed", { deselectable: false, values: ["left"] }, ["press left", "press right"]],
  ["several can be let go", { deselectable: false, multiple: true, values: ["left"] }, ["press left"]],
  ["tab goes to the pressed one, and then to the last one with focus", { values: ["center"] }, ["key Tab", "key Tab", "key ArrowRight", "key Tab", "key Shift+Tab", "key Shift+Tab"]],
  ["arrows reach a disabled one, which can't be pressed", { disable: "center" }, ["press left", "key ArrowRight", "key Enter", "press center"]],
  ["a disabled group", { disabled: true, values: ["center"] }, ["key Tab", "key Tab", "key Enter", "key ArrowRight", "press right"]],
]

export default { cases, style }
