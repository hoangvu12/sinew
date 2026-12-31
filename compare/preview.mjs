const style = `
  button { position: absolute; top: 0; padding: 0; border: 0; width: 60px; height: 30px; }
  [data-part=serif] { left: 60px; }
  [data-part=wide] { left: 120px; }
  [data-part=mono] { left: 180px; }
  [data-part=fonts] > button { top: 30px; }
  [data-part=after] { top: 60px; }
`

const cases = [
  ["a press shows one, sliding shows the others, and letting go chooses", {}, ["press 90,45", "press 30,45", "move 90,45", "down", "move 150,45", "move 210,45", "up", "move 30,45", "down", "move 30,200", "up", "move 90,45", "down", "move 210,45", "up", "move 90,45", "down", "move 150,45", "up"]],
  ["escape in a slide puts it back", {}, ["move 90,45", "down", "move 210,45", "key Escape", "move 90,45", "up", "down", "key Escape", "move 210,45", "up"]],
  ["arrow keys show the next, and enter chooses it", { value: "serif", keys: true }, ["key Tab", "key Tab", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key Escape", "key Escape", "key Space", "key ArrowLeft", "key Tab", "key Shift+Tab", "key ArrowLeft", "key Enter", "show serif", "key Enter"]],
  ["from code", {}, ["show serif", "show wide", "show mono", "clear"]],
]

export default { cases, style }
