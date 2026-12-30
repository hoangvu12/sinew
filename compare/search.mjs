const cases = [
  ["typing narrows the list and highlights the best match", {}, ["press trigger", "type b", "key ArrowDown", "type l", "type x", "key Backspace", "key Enter", "key Enter", "type LEE", "key Enter"]],
  ["keys in the search field", {}, ["press trigger", "key ArrowUp", "key ArrowDown", "key ArrowDown", "key PageDown", "key PageUp", "type ro", "key Home", "type b", "key End", "key Space", "key Backspace", "key Alt+ArrowUp"]],
  ["closing empties the search", {}, ["press trigger", "type b", "key Escape", "press trigger", "type c", "press 600,20", "press trigger", "type c", "press trigger", "press trigger", "type c", "key Tab"]],
  ["closing empties the search once the list has left", { animated: true }, ["press trigger", "type b", "wait 400", "key Escape", "wait 60", "wait 400"]],
  ["keywords", {}, ["press trigger", "type itr", "key Enter"]],
  ["matching from the start", { filter: "startsWith" }, ["press trigger", "type b", "type r", "key Backspace", "key Backspace", "type sour", "type  l"]],
  ["best matches first", { filter: "short" }, ["press trigger", "type e", "key ArrowDown", "type r", "key Enter"]],
  ["results that come later", { filter: "none" }, ["press trigger", "type a", "results pear,plum", "results fig,plum", "key ArrowDown", "results fig,date,plum", "results kiwi,lime", "results", "results kiwi"]],
  ["pointing and pressing keep the focus in the search field", { multiple: true }, ["press trigger", "type b", "move item:broccoli", "press item:blueberry", "press item:broccoli", "press item:blueberry", "type r", "key Enter", "key Alt+ArrowUp"]],
  ["typing brings the best match into view", { items: "towns" }, ["press trigger", "key PageDown", "type 1", "key PageDown", "type 5", "key Backspace", "key Backspace"]],
  ["typing after the wheel", { items: "towns" }, ["press trigger", "move 80,250", "wheel 300", "key ArrowUp", "type t", "wheel 300", "type o"]],
  ["select all of a list", { multiple: true, all: "list", values: ["carrot"] }, ["press trigger", "key ArrowUp", "key ArrowUp", "press item:all", "type l", "press item:all", "press item:all", "type zz", "press item:all"]],
  ["select all of a group", { multiple: true, all: "groups", isComposed: true }, ["press trigger", "press item:all Fruit", "press item:all Vegetables", "press item:all Fruit", "press item:apple", "type le", "press item:all Vegetables", "key Enter", "type mon"]],
  ["clear", { values: ["leek"] }, ["press clear", "press trigger", "key Enter", "press clear"]],
  ["read only", { values: ["leek"], readOnly: true }, ["press trigger", "type b", "key Enter", "press item:broccoli"]],
  ["the next page", { items: "towns", loop: false, loads: true }, ["press trigger", "key PageDown", "key ArrowDown", "add 20", "status idle", "key ArrowUp", "key ArrowDown", "move 80,250", "wheel 2000", "status error", "key PageDown", "status idle", "key PageDown", "key PageUp", "type 5", "key Backspace", "key PageDown"]],
  ["one result is the last one", { items: "towns", loads: true }, ["press trigger", "type 39", "status idle", "key ArrowDown"]],
  ["arrows scroll the list", { items: "towns", arrows: true, isRough: true, animated: true }, ["press trigger", "move down", "wait 1184", "move 80,250", "wait 160", "move down", "wait 1800", "move up", "wait 2600"]],
]

const style = `
  [data-part=trigger] { position: absolute; left: 40px; top: 100px; width: 160px; height: 32px; padding: 0; border: 0; }
  [data-part=clear] { position: absolute; left: 210px; top: 100px; width: 32px; height: 32px; padding: 0; border: 0; }
  [data-part=list] { display: flex; flex-direction: column; margin: 0; padding: 0; border: 0; width: var(--anchor-width); max-height: var(--available-height); overflow: hidden; outline: 0; }
  [data-part=after] { position: absolute; left: 600px; top: 440px; width: 20px; height: 20px; padding: 0; border: 0; }
  .animated { transition: opacity 150ms; }
  .animated[data-closed] { opacity: 0; }
  [data-part=list] > * { flex: none; }
  [data-part=search] { height: 30px; width: 100%; padding: 0; border: 0; outline: 0; }
  [data-part=rows] { flex: 0 1 auto; min-height: 0; padding: 4px; overflow-y: auto; scroll-padding-block: 4px; outline: 0; }
  [data-part=up], [data-part=down] { height: 16px; }
  [data-part^=heading] { height: 24px; }
  [role=option] { height: 28px; overflow: hidden; }
  [data-part=status] { height: 20px; }
  [data-part=empty]:not(:empty) { height: 40px; }
`

export default { cases, style }
