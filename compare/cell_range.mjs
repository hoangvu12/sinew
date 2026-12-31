const cases = [
  ["keys grow it", {}, ["key Tab", "key Shift+ArrowRight", "key Shift+ArrowDown", "key Shift+ArrowUp", "key Shift+ArrowLeft", "key Shift+ArrowLeft", "key ArrowDown", "key Shift+End", "key Shift+Home", "key Shift+Control+ArrowRight", "key Shift+Control+ArrowDown", "key Escape", "key Escape", "key Shift+Control+End", "key ArrowRight", "key ArrowDown", "key Shift+Control+ArrowUp", "key Shift+Control+ArrowLeft", "key ArrowDown", "key Shift+Control+Home", "key Shift+Control+Home"]],
  ["rows, columns and everything", {}, ["press cell:1:2", "key Shift+ArrowUp", "key Shift+Space", "key Escape", "key Shift+ArrowRight", "key Control+Space", "key Control+a", "range rows", "range columns", "range all"]],
  ["a drag and Shift with a press", {}, ["press cell:1:1", "down", "move cell:2:3", "move cell:1:1", "move cell:0:0", "up", "move cell:3:3", "hold Shift", "press cell:2:0", "press cell:0:2", "release Shift", "press cell:3:3"]],
  ["right to left", { rtl: true }, ["press cell:1:1", "key Shift+ArrowLeft", "key Shift+Control+ArrowRight"]],
  ["keys in a grid that scrolls", { scrolls: true }, ["press cell:1:1", ...Array(5).fill("key Shift+ArrowRight"), ...Array(4).fill("key Shift+ArrowDown"), "key Shift+Control+End", "key Shift+Home", "key Control+a", "key Escape", "key Control+End", "key ArrowUp", "key Control+Home"]],
  ["a drag held at the edge of a grid that scrolls", { scrolls: true }, ["move cell:1:1", "down", "move 224,252", "frames 1", "frames 3", "move 140,180", "frames 2", "move 300,180", "frames 3", "move 140,180", "move 140,300", "frames 20", "move 64,108", "frames 4", "up", "frames 2"]],
  ["a grid that scrolls, from the right", { scrolls: true, rtl: true }, ["press cell:1:1", ...Array(5).fill("key Shift+ArrowLeft"), "key ArrowLeft", "move cell:2:3", "down", "move 48,180", "frames 4", "move 232,180", "frames 3", "up"]],
]

const style = `
  [role=grid] { position: absolute; left: 40px; top: 100px; }
  [data-scrolls] { width: 200px; height: 160px; overflow: auto; }
  [data-scrolls]::-webkit-scrollbar { display: none; }
  [role=row] { display: flex; width: max-content; }
  [role=gridcell] { width: 40px; height: 32px; }
`

export default { cases, style }
