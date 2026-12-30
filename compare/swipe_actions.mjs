const style = `
  button { padding: 0; border: 0; width: 60px; height: 40px; }
  [data-part=before], [data-part=after] { position: absolute; left: 40px; top: 0; }
  [data-part=after] { top: 160px; }
  [data-part=rows] { position: absolute; left: 40px; top: 40px; width: 300px; }
  [data-slot=rows-row] { position: relative; height: 40px; overflow: hidden; }
  [data-slot=rows-content] { position: relative; z-index: 1; height: 100%; transform: translateX(var(--swipe-x, 0px)); }
  [data-slot=rows-actions] { position: absolute; top: 0; bottom: 0; display: flex; }
  [data-slot=rows-actions][data-side=start] { inset-inline-start: 0; }
  [data-slot=rows-actions][data-side=end] { inset-inline-end: 0; }
`

const cases = [
  ["a swipe opens a row past half its actions, and a press closes it", {}, ["move 300,60", "down", "move 296,60", "move 260,60", "wait 100", "up", "move 300,60", "down", "move 220,60", "wait 100", "up", "press 100,60", "move 100,60", "down", "move 260,60", "wait 100", "up", "move 300,100", "down", "wait 100", "up"]],
  ["a flick opens it the way it goes, and back", {}, ["move 200,60", "down", "move 172,60", "up", "wait 500", "move 100,60", "down", "move 128,60", "up"]],
  ["a swipe all the way", { full: true }, ["move 300,60", "down", "move 100,60", "move 140,60", "move 60,60", "wait 100", "up", "move 60,100", "down", "move 300,100", "wait 100", "up"]],
  ["a press, a move down and a locked row are no swipe", {}, ["press 200,60", "move 200,60", "down", "move 204,100", "move 100,100", "up", "move 200,140", "down", "move 100,140", "up"]],
  ["its actions take a press, and a press outside closes", {}, ["show mail,end", "press 310,60", "press 500,300", "show note,start", "show note,end", "close"]],
  ["keys", {}, ["key Tab", "key Tab", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key ArrowDown", "key Shift+ArrowLeft", "key ArrowRight", "key ArrowLeft", "key Escape", "key Escape", "key ArrowLeft", "key Tab"]],
  ["from the right", { rtl: true }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key Escape", "move 100,60", "down", "move 160,60", "wait 100", "up"]],
]

export default { cases, style }
