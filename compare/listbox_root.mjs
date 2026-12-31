const cases = [
  ["one: keys select what they move to", {}, ["key Tab", "key Tab", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowUp", "key Home", "key ArrowUp", "key ArrowDown", "key PageDown", "key PageUp", "key End", "key Control+ArrowUp", "key Space", "key Enter", "key Tab", "key Shift+Tab", "key Shift+Tab"]],
  ["one: typing selects, and Space goes on typing", {}, ["key Tab", "key Tab", "type orange f", "wait 600", "type b", "type b", "wait 600", "type g", "key Space"]],
  ["one, pressed", { values: ["banana"], deselectable: true }, ["key Tab", "key Tab", "press lemon", "press lemon", "key Space", "key ArrowDown", "key ArrowUp", "press apple", "key Shift+Tab", "set melon", "key Tab", "press before", "press 42,120", "activate apple", "move lemon", "down", "move banana", "up"]],
  ["one, selected by hand", { values: ["grape"], activation: "manual", loop: false }, ["key Tab", "key Tab", "key ArrowUp", "key End", "key ArrowDown", "type a", "key Space", "key ArrowDown", "key Enter", "key ArrowDown", "key Tab", "key Shift+Tab"]],
  ["several: Space adds, Shift selects a range", { multiple: true }, ["key Tab", "key Tab", "key ArrowDown", "key Space", "key Shift+ArrowDown", "key Shift+ArrowDown", "key Shift+ArrowUp", "key ArrowDown", "key ArrowDown", "key Space", "key Shift+Home", "key Shift+ArrowUp", "key Shift+End", "key ArrowUp", "key Shift+Space", "key Control+a", "key Control+a", "key Shift+ArrowUp"]],
  ["several: Shift starts a range where focus is", { multiple: true, values: ["melon"] }, ["key Tab", "key Tab", "key Shift+ArrowUp", "key Shift+ArrowUp", "set apple", "key Shift+ArrowUp", "take blueberry", "key Shift+ArrowDown"]],
  ["several that keys replace", { multiple: true, activation: "automatic" }, ["hold Shift", "press melon", "press lemon", "release Shift", "press banana", "press lemon", "hold Control", "press apple", "key ArrowDown", "key Space", "hold Shift", "press blueberry", "release Control", "press melon", "release Shift", "key ArrowDown", "key Shift+ArrowUp", "key Control+Shift+ArrowUp", "type b", "key Space"]],
  ["read only", { values: ["banana"], readOnly: true, multiple: true }, ["key Tab", "key Tab", "key ArrowDown", "key Space", "press apple", "key Control+a"]],
  ["disabled", { values: ["banana"], disabled: true }, ["key Tab", "key Tab", "press apple"]],
  ["refused", { values: ["banana"], multiple: true, refuses: true }, ["press apple", "hold Shift", "press blueberry"]],
  ["a long list", { items: "towns", values: ["town20"] }, ["key Tab", "key Tab", "key ArrowDown", "key PageUp", "key Home", "key PageDown", "press 60,102", "press 60,103", "move 60,200", "wheel 200", "key ArrowDown", "press 60,280", "press 60,102", "wheel -5000", "key Tab", "key Shift+Tab", "wheel 400", "key Tab", "key Shift+Tab", "wheel 400", "key Shift+Tab"]],
  ["a long list that something else scrolls", { items: "towns", values: ["town20"], keepInView: false }, ["key Tab", "key Tab", "key End"]],
  ["an item goes away", { multiple: true, values: ["melon"] }, ["press banana", "take banana", "key Space", "take melon", "key ArrowDown"]],
  ["a row right to left", { orientation: "horizontal", rtl: true }, ["press apple", "key ArrowLeft", "key ArrowRight", "key ArrowDown", "key End"]],
]

const style = `
  [data-part] { width: 60px; height: 30px; padding: 0; border: 0; }
  [data-part=list] { position: absolute; inset-inline-start: 40px; top: 100px; width: 160px; height: 200px; box-sizing: border-box; padding: 4px; overflow-y: auto; scrollbar-width: none; }
  [role=option] { width: auto; height: 28px; }
  [role=listbox][aria-orientation=horizontal] { display: flex; width: 560px; height: 38px; }
  [role=listbox][aria-orientation=horizontal] [role=option] { width: 60px; height: 30px; }
  [data-part=before], [data-part=after] { position: absolute; inset-inline-start: 0; top: 0; }
  [data-part=after] { top: 400px; }
`

export default { cases, style }
