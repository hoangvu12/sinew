const cases = [
  ["keys grow it", {}, ["key Tab", "key Shift+ArrowRight", "key Shift+ArrowDown", "key Shift+ArrowUp", "key Shift+ArrowLeft", "key Shift+ArrowLeft", "key ArrowDown", "key Shift+End", "key Shift+Home", "key Shift+Control+ArrowRight", "key Shift+Control+ArrowDown", "key Escape", "key Escape", "key Shift+Control+End", "key ArrowRight", "key ArrowDown", "key Shift+Control+ArrowUp", "key Shift+Control+ArrowLeft", "key ArrowDown", "key Shift+Control+Home", "key Shift+Control+Home"]],
  ["rows, columns and everything", {}, ["press cell:1:2", "key Shift+ArrowUp", "key Shift+Space", "key Escape", "key Shift+ArrowRight", "key Control+Space", "key Control+a", "range rows", "range columns", "range all"]],
  ["a drag and Shift with a press", {}, ["press cell:1:1", "down", "move cell:2:3", "move cell:1:1", "move cell:0:0", "up", "move cell:3:3", "hold Shift", "press cell:2:0", "press cell:0:2", "release Shift", "press cell:3:3"]],
  ["right to left", { rtl: true }, ["press cell:1:1", "key Shift+ArrowLeft", "key Shift+Control+ArrowRight"]],
]

const style = `
  [role=grid] { position: absolute; left: 40px; top: 100px; }
  [role=row] { display: flex; }
  [role=gridcell] { width: 40px; height: 32px; }
`

export default { cases, style }
