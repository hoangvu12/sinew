const style = `
  [data-part=board] { position: absolute; left: 40px; top: 40px; width: 300px; height: 200px; transform-origin: 0 0; }
  [data-part=board] > div { position: absolute; width: 60px; height: 40px; }
`

const cases = [
  ["a drag lands on the grid, a press that stays is a click", { step: 10 }, ["move a", "down", "move 72,81", "up", "down", "move 133,97", "up"]],
  ["escape and another window put it back", {}, ["move a", "down", "move 133,97", "key Escape", "up", "move a", "down", "move 133,97", "window inactive"]],
  ["Alt with the arrows moves it within its bounds", { step: 4, largeStep: 30, bounded: true }, ["key Tab", "key Alt+ArrowRight", "key Alt+Shift+ArrowDown", "key ArrowLeft", "key Alt+Shift+ArrowUp", "key Alt+Shift+ArrowUp", "key Alt+Shift+ArrowLeft", "key Alt+Shift+ArrowLeft", "move a", "down", "move 500,400", "up"]],
  ["a group moves together, without the ones that stay", { group: ["a", "b", "c"], fixed: ["c"] }, ["move b", "down", "move 190,150", "up", "key Alt+Shift+ArrowDown", "press c", "down", "move 190,250", "up", "key Alt+ArrowDown"]],
  ["on a zoomed board it keeps up with the mouse", { scale: 2 }, ["move a", "down", "move 130,141", "up"]],
  ["code moves them", {}, ["by a+b,10.4,5", "to b,33,44", "to b,33,44"]],
]

export default { cases, style }
