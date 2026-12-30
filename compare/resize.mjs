const style = `
  [data-part=board] { position: absolute; left: 40px; top: 40px; width: 300px; height: 200px; transform-origin: 0 0; }
  [data-resize-handle] { position: absolute; width: 12px; height: 12px; }
  [data-resize-handle*=n] { top: 0; } [data-resize-handle*=s] { bottom: 0; } [data-resize-handle*=w] { left: 0; } [data-resize-handle*=e] { right: 0; }
  [data-resize-handle=n], [data-resize-handle=s] { left: 40px; } [data-resize-handle=w], [data-resize-handle=e] { top: 30px; }
`

const cases = [
  ["a drag lands on the grid, a press that stays is a click", { step: 10 }, ["press se", "down", "move 275,193", "up", "move w", "down", "move 126,115", "up"]],
  ["the box itself moves", { step: 10 }, ["move 180,140", "down", "move 203,151", "up", "key ArrowLeft", "press 200,150"]],
  ["escape and another window put it back", {}, ["move se", "down", "move 275,193", "key Escape", "up", "move se", "down", "move 275,193", "window inactive"]],
  ["Shift keeps the shape", {}, ["hold Shift", "move se", "down", "move 285,193", "up", "release Shift"]],
  ["keys on a side", { step: 4, largeStep: 30, min: [40, 30], max: [200, 150] }, ["press e", "key ArrowRight", "key ArrowDown", "key Control+ArrowRight", "key Shift+ArrowLeft", "key PageUp", "key PageDown", "key End", "key End", "key Home"]],
  ["keys on the top", { min: [40, 30] }, ["press n", "key PageUp", "key PageDown", "key Home", "key End", "key ArrowUp", "key ArrowRight"]],
  ["keys on the bottom and the left", { min: [40, 30], max: [200, 150] }, ["press s", "key PageDown", "key End", "press w", "key PageUp", "key Home"]],
  ["keys on a corner", {}, ["press ne", "key ArrowUp", "key ArrowRight", "key PageUp"]],
  ["a drag on empty space draws a box", { scale: 2 }, ["move 120,60", "down", "move 90,100", "up", "move 200,120", "down", "move 160,90", "hold Shift", "move 150,90", "up", "release Shift"]],
  ["code resizes it", {}, ["by se,10,20", "to 10,20,30,40", "to 10,20,30,40"]],
  ["it stays when it is disabled", { disabled: true }, ["press e", "down", "move 275,193", "up", "key Home", "by e,10,20"]],
]

export default { cases, style }
