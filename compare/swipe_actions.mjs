const style = `
  button { padding: 0; border: 0; width: 60px; height: 40px; }
  [data-part=before], [data-part=after] { position: absolute; left: 40px; top: 0; }
  [data-part=after] { top: 200px; }
  [data-part=delete] { margin-inline-start: 10px; }
  [data-part=mark] { display: block; width: 10px; height: 10px; }
  [data-part=rows] { position: absolute; left: 40px; top: 40px; width: 300px; }
  [data-slot=rows-row] { position: relative; height: 40px; overflow: hidden; }
  [data-slot=rows-content] { position: relative; z-index: 1; height: 100%; transform: translateX(var(--swipe-x, 0px)); }
  [data-slot=rows-actions] { position: absolute; top: 0; bottom: 0; display: flex; }
  [data-slot=rows-actions][data-side=start] { inset-inline-start: 0; }
  [data-slot=rows-actions][data-side=end] { inset-inline-end: 0; }
`

const cases = [
  ["a swipe opens a row past half its actions, and a press closes it", {}, ["move 300,60", "down", "move 296,60", "move 260,60", "wait 100", "up", "move 300,60", "down", "move 100,60", "wait 100", "up", "press 100,60", "move 100,60", "down", "move 260,60", "wait 100", "up", "move 300,100", "down", "wait 100", "up"]],
  ["a flick opens it the way it goes, and back", {}, ["move 200,60", "down", "flick 172,60", "wait 500", "key ArrowRight", "key Escape", "move 200,60", "down", "flick 172,60", "wait 500", "key ArrowLeft", "move 200,60", "down", "flick 172,60", "wait 500", "move 100,60", "down", "flick 128,60"]],
  ["a swipe all the way", { full: true }, ["move 300,60", "down", "move 100,60", "move 140,60", "move 60,60", "window away", "window active", "press 100,60", "move 300,60", "down", "move 60,60", "wait 100", "up", "move 60,100", "down", "move 300,100", "wait 100", "up"]],
  ["no swipes", {}, ["press 200,60", "move 200,60", "down", "move 204,100", "move 100,100", "up", "move 200,140", "down", "move 100,140", "up", "move 200,180", "down", "move 100,180", "move 100,300", "up", "move 200,60", "down", "window away", "window active"]],
  ["its actions take a press, and a press outside closes", {}, ["show mail,end", "press 310,60", "press 275,60", "press 500,300", "show note,start", "show note,end", "close"]],
  ["keys", {}, ["key Tab", "key Tab", "key Tab", "key Shift+Tab", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key Escape", "key ArrowRight", "key Escape", "key ArrowDown", "key Shift+ArrowLeft", "key ArrowRight", "key ArrowLeft", "key Escape", "key Escape", "key ArrowDown", "key ArrowLeft", "key ArrowUp", "key ArrowLeft", "key Tab"]],
  ["keys while it still slides", { animated: true }, ["key Tab", "key Tab", "key ArrowRight", "key Escape", "wait 800"]],
  ["keys while it is open and focus is elsewhere", {}, ["key Tab", "show mail,end", "key ArrowRight", "key Tab", "key Tab", "key Shift+Tab", "key Escape"]],
  ["with less motion", { reduces: true }, ["show mail,end", "show note,end", "close"]],
  ["from the right", { rtl: true }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key Escape", "move 100,60", "down", "move 180,60", "wait 100", "up"]],
]

export default { cases, style }
