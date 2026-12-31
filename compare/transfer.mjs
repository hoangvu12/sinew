const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [role=listbox] { position: absolute; top: 60px; width: 120px; height: 300px; }
  [data-part=todo] { left: 40px; }
  [data-part=doing] { left: 200px; }
  [data-part=done] { left: 360px; }
  [role=option] { width: 120px; height: 40px; }
  [data-scroll] { height: 200px; overflow-y: auto; overflow-anchor: none; user-select: none; }
  [data-scroll]::-webkit-scrollbar { display: none; }
`

const three = { todo: ["ant", "bee", "cat"], doing: ["dog", "eel"], done: ["fox"] }

const cases = [
  ["the keyboard carries an item within its list and across", three, ["key Tab", "key Tab", "key Tab", "key Space", "key ArrowUp", "key ArrowUp", "key End", "key ArrowRight", "key Home", "key ArrowDown", "key ArrowRight", "key ArrowRight", "key Enter", "key Tab", "key Space", "key ArrowLeft", "key Escape"]],
  ["tab and a press elsewhere put a carried item back", { todo: ["ant"], doing: ["dog"], done: ["fox"] }, ["press ant", "key Space", "key ArrowRight", "key Tab", "key Space", "key ArrowRight", "press after"]],
  ["the mouse leaves no outline", { ...three, ring: true }, ["press bee", "move 100,80", "down", "move 260,100", "up"]],
  ["right to left", { ...three, rtl: true }, ["press dog", "key Space", "key Control+ArrowLeft", "key ArrowLeft", "key Space"]],
  ["the mouse carries an item to the list it is over or nearest to", three, ["press ant", "move bee", "down", "move 250,95", "move 250,145", "move 610,30", "move 20,440", "move 170,75", "move 170,90", "up", "key Space"]],
  ["a list draws only some of its items", { todo: ["ant", "bee"], doing: ["gnu", "dog", "fox", "eel"], hidden: ["gnu", "fox"] }, ["move bee", "down", "move 250,70", "move 250,125", "move 400,200", "up"]],
  ["escape and another window end a drag", three, ["move bee", "down", "move 250,95", "key Escape", "up", "move bee", "down", "move 250,95", "window inactive"]],
  ["lists that are full are passed over", { ...three, limit: 2 }, ["press ant", "key Space", "key ArrowRight", "key ArrowLeft", "key Space", "press dog", "down", "move 100,95", "move 250,145", "up", "send ant,doing,0", "send dog,doing,0"]],
  ["a list takes a group whole or not at all", { ...three, limit: 2, group: ["dog", "fox"] }, ["press fox", "key Space", "key ArrowLeft", "key Escape", "press dog", "key Space"]],
  ["an item that can't be picked up", { ...three, fixed: ["bee"] }, ["press bee", "key Space", "down", "move 250,95", "up", "send bee,done,0"]],
  ["a group from several lists moves as one", { ...three, group: ["ant", "bee", "eel", "fox"], fixed: ["fox"] }, ["press bee", "key Space", "key ArrowRight", "key Space", "move ant", "down", "move 400,200", "up"]],
  ["a refused move", { ...three, refuse: true }, ["press ant", "key Space", "key ArrowRight", "key Space", "press 600,30"]],
  ["code lifts, moves, drops and sends", three, ["press before", "lift bee", "to done,0", "drop", "lift ant", "to doing,1", "cancel", "send ant,done,1"]],
  ["the lists change while an item is up", { ...three, limit: 3 }, ["press bee", "key Space", "key ArrowRight", "remove dog", "remove bee", "press before", "lift cat", "to doing,1", "add gnu,doing", "fill dog,doing", "add bee,doing", "lift dog", "to doing,2", "drop"]],
  ["a long list scrolls while an item is held near its edge", { todo: ["ant", "bee", "cat", "dog", "eel", "fox", "hen", "ibe"], doing: ["gnu"], done: [], scroll: true }, ["move gnu", "down", "move 90,244", "frames 4", "frames 30", "up"]],
]

export default { cases, style }
