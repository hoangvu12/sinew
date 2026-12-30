const cases = [
  ["in order", {}, ["key Tab", "key Tab", "key Enter", "key ArrowRight", "key Enter", "key ArrowRight", "key Enter", "key ArrowRight", "key Space", "key ArrowRight", "key ArrowRight", "key Home", "key ArrowLeft", "key Tab", "key Tab", "key Enter", "key Shift+Tab", "key Shift+Tab", "key Shift+Tab", "key Space"]],
  ["next and previous", {}, ["press previous", "press next", "press next", "press next", "press next", "press previous", "press previous", "press cart", "press cart", "press pay"]],
  ["past a completed step", { completed: "ship" }, ["press pay", "press cart", "press done"]],
  ["in any order, from top to bottom", { linear: false, loop: false, orientation: "vertical", defaultValue: "ship" }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowDown", "key End", "key ArrowDown", "key Shift+Tab", "key Tab", "key End", "key Space", "press gift"]],
  ["a step goes away", { linear: false, defaultValue: "pay" }, ["remove cart", "press pay:field", "remove pay", "press ship:field", "remove done"]],
  ["the first step goes away", { defaultValue: "cart" }, ["remove cart"]],
]

const style = `
  [data-part] { width: 60px; height: 24px; padding: 0; border: 0; }
  ol { display: flex; margin: 0; padding: 0; list-style: none; }
`

export default { cases, style }
