const cases = [
  ["one tab stop, and arrows that skip taken seats", {}, ["key Tab", "key Tab", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowDown", "key ArrowUp", "key ArrowUp", "key Tab", "key Shift+Tab", "key Shift+Tab", "key Tab"]],
  ["home, end and the corners", {}, ["key Tab", "key Tab", "key ArrowDown", "key End", "key Home", "key Control+End", "key End", "key Control+Home", "key Control+ArrowDown", "key Alt+ArrowDown"]],
  ["right to left", { rtl: true }, ["press seat:1:2", "key ArrowLeft", "key ArrowRight", "key Home"]],
  ["rows that are not drawn yet", { rows: 40, shown: 5, page: 5 }, ["press seat:1:1", "key PageUp", "key PageDown", "key PageDown", "key ArrowUp", "key PageUp", "key Control+End", "key PageDown", "key ArrowUp", "key PageDown", "key PageUp"]],
  ["the mouse alone", {}, ["press before", "press seat:1:1", "press seat:1:4", "key ArrowRight", "press seat:1:1", "press after", "press seat:2:2"]],
]

const style = `
  [role=grid] { position: absolute; left: 40px; top: 100px; }
  [role=row] { display: flex; }
  [role=gridcell] { width: 40px; height: 32px; }
`

export default { cases, style }
