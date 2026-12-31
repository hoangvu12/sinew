const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [role=listbox] { position: absolute; left: 40px; top: 60px; width: 240px; }
  [role=option] { width: 240px; height: 40px; }
  [data-run=horizontal], [data-run=grid] { display: flex; flex-wrap: wrap; width: 240px; }
  [data-run=horizontal] { width: 420px; }
  [data-run=horizontal] [role=option], [data-run=grid] [role=option] { width: 80px; height: 60px; }
  [data-scroll] { height: 200px; overflow-y: auto; overflow-anchor: none; user-select: none; }
  [data-scroll]::-webkit-scrollbar { display: none; }
`

const five = { order: ["ant", "bee", "cat", "dog", "eel"], orientation: "vertical" }
const leftward = { order: ["ant", "bee", "cat", "dog", "eel"], orientation: "horizontal", rtl: true }
const grid = { order: ["ant", "bee", "cat", "dog", "eel", "fox", "gnu"], orientation: "grid" }

const cases = [
  ["the keyboard picks up, moves, drops and puts back", five, ["key Tab", "key Tab", "key Space", "key ArrowDown", "key ArrowDown", "key ArrowUp", "key Enter", "key Enter", "key End", "key ArrowDown", "key Home", "key ArrowUp", "key Escape", "key Space", "key Space"]],
  ["other keys do nothing while an item is up", five, ["key Tab", "key Tab", "key Control+Space", "key Space", "key ArrowRight", "key Control+ArrowDown", "type x", "key ArrowDown", "key Tab", "type x", "key Space", "key ArrowDown", "key Shift+Tab"]],
  ["pressing elsewhere puts a lifted item back", five, ["key Tab", "key Tab", "key Space", "key ArrowDown", "press after"]],
  ["a lifted item waits while another window is in front", five, ["key Tab", "key Tab", "key Space", "key ArrowDown", "window inactive", "window active", "key ArrowDown", "key Space"]],
  ["a press that stays is a click, and a drag is not", five, ["press cat", "down", "move 51,161", "up", "move cat", "down", "move 50,220", "move 50,160", "up"]],
  ["a second drag starts afresh", five, ["move bee", "down", "move 50,150", "up", "move 50,178", "down", "move 50,155", "up"]],
  ["code lifts, moves, drops and sends", five, ["press ant", "lift bee", "to 3", "drop", "lift ant", "to 2", "cancel", "send eel,0"]],
  ["escape and another window end a drag", five, ["move bee", "down", "move 50,200", "key ArrowDown", "key Escape", "up", "move bee", "down", "move 50,200", "window inactive"]],
  ["an item that can't be picked up", { ...five, fixed: ["bee"] }, ["key Tab", "key Tab", "key Tab", "key Space", "move bee", "down", "move 50,200", "up", "move ant", "down", "move 50,150", "up"]],
  ["a group moves as one", { ...five, group: ["ant", "cat", "eel"], fixed: ["eel"] }, ["key Tab", "key Tab", "key Tab", "key Tab", "key Space", "key ArrowDown", "key End", "key Enter", "move cat", "down", "move 50,70", "up", "move bee", "down", "move 50,250", "up"]],
  ["a refused order", { ...five, refuse: true }, ["key Tab", "key Tab", "key Space", "key ArrowDown", "key Space", "move cat", "down", "move 50,70", "up"]],
  ["the list changes while an item is up", five, ["key Tab", "key Tab", "key Space", "key ArrowDown", "key ArrowDown", "remove bee", "key ArrowDown", "key Space", "key Space", "remove ant", "press dog", "key Space"]],
  ["the dragged item goes away", five, ["move bee", "down", "move 50,200", "remove bee", "up", "press cat", "down", "remove cat", "move eel", "up"]],
  ["along a line, right to left", leftward, ["key Tab", "key Tab", "key Space", "key ArrowLeft", "key ArrowRight", "key Escape", "move ant", "down", "move 300,90", "move 250,90", "move 330,90", "up"]],
  ["a grid", grid, ["key Tab", "key Tab", "key Space", "key ArrowDown", "key ArrowRight", "key ArrowDown", "key ArrowUp", "key ArrowUp", "key ArrowUp", "key Space", "move eel", "down", "move 60,90", "move 210,90", "move 60,210", "up"]],
  ["a long list scrolls while an item is held near its edge", { order: ["ant", "bee", "cat", "dog", "eel", "fox", "gnu", "hen", "ibe"], orientation: "vertical", scroll: true }, ["move bee", "down", "move 50,244", "frames 4", "frames 3", "frames 30", "move 50,84", "frames 5", "up"]],
]

export default { cases, style }
