const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [role=tree] { position: absolute; left: 40px; top: 60px; width: 240px; }
  [role=treeitem] { width: 240px; height: 40px; }
  [data-scroll] { height: 200px; overflow-y: auto; overflow-anchor: none; user-select: none; }
  [data-scroll]::-webkit-scrollbar { display: none; }
`

const six = { rows: ["ant0", "bee1", "cat1", "dog0", "eel1", "fox0"] }

const cases = [
  ["the keyboard moves a row between rows and levels", six, ["press bee", "key Space", "key ArrowDown", "key ArrowDown", "key ArrowRight", "key ArrowLeft", "key ArrowDown", "key ArrowRight", "key ArrowRight", "key ArrowDown", "key ArrowUp", "key Enter", "key Space", "key Home", "key ArrowUp", "key End", "key ArrowDown", "key Escape"]],
  ["the mouse moves a row up, down and sideways", six, ["press fox", "move bee", "down", "move 50,150", "move 71,175", "move 69,175", "move 20,230", "move 50,90", "up"]],
  ["right to left", { ...six, rtl: true }, ["press fox", "key Space", "key ArrowLeft", "key ArrowRight", "key Escape", "down", "move 20,270", "up"]],
  ["escape and another window end a drag", six, ["move bee", "down", "move 50,150", "key Escape", "up", "move bee", "down", "move 50,150", "window inactive"]],
  ["tab and a press elsewhere put a row back", six, ["press bee", "key Space", "key ArrowDown", "key Tab", "key Space", "key ArrowDown", "press after"]],
  ["no deeper than allowed, with everything under it", { rows: ["ant0", "bee1", "cat1", "dog0", "eel1"], deepest: 1 }, ["press dog", "key Space", "key ArrowRight", "key ArrowUp", "key ArrowDown", "key Escape", "press eel", "key Space", "key ArrowUp", "key ArrowRight", "key Escape"]],
  ["closed rows are stepped over", { ...six, closed: ["dog"] }, ["press fox", "key Space", "key ArrowUp", "key ArrowRight", "key ArrowDown", "key Space", "press dog", "key Space", "key Home", "key Space"]],
  ["a row that can't be picked up", { ...six, fixed: ["bee"] }, ["press bee", "key Space", "key Control+Space", "down", "move 50,150", "up"]],
  ["a refused move", { ...six, refuse: true }, ["press bee", "key Space", "key ArrowDown", "key Control+ArrowDown", "key Space"]],
  ["code lifts, moves, drops and sends", six, ["press fox", "lift bee", "lift cat", "key ArrowDown", "to 3,1", "drop", "lift ant", "to 9,9", "cancel", "send eel,ant,3", "send eel,,1", "send eel,,1"]],
  ["the rows change while one is up", six, ["press before", "lift bee", "to 2,1", "become ant0,cat1,gnu2,bee1,dog0", "become dog0,ant0,cat1,bee1", "become dog0,cat0,ant0,hen1,bee1", "to 3,1", "become dog0,ant0,bee0,fox0", "to 2,1", "become fox0,dog0,bee0", "drop", "become ant0,bee1,cat1", "lift bee", "to 2,1", "to 1,1", "become ant0,gnu1,cat1,bee1", "become ant0,dog0", "lift ant", "to 1,0", "to 0,0", "become gnu0,ant0"]],
  ["a long tree scrolls while a row is held near its edge", { rows: ["ant0", "bee1", "cat1", "dog0", "eel1", "fox0", "gnu1", "hen0", "ibe0"], scroll: true }, ["move bee", "down", "move 50,244", "frames 4", "frames 30", "move 50,84", "frames 5", "up"]],
]

export default { cases, style }
