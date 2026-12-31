const right = "key ArrowRight"
const left = "key ArrowLeft"
const down = "key ArrowDown"

const cases = [
  ["one tab stop, and arrows and letters between the triggers", {}, ["key Tab", "key Tab", right, right, right, right, left, "key Home", "key End", "type e", "wait 600", "type v", "key Shift+Tab", "key Tab", "key Tab", "focus"]],
  ["each key opens a menu at one end", {}, ["key Tab", "key Tab", "key Enter", "key Escape", "key Space", "key Escape", down, "key Escape", "key ArrowUp", "key Escape", right, right, "key Enter", down, "key ArrowUp"]],
  ["arrows go on to the next menu", {}, ["press file", down, right, right, right, "press help", left, left, "press edit", left, down, right, right, left, right, right]],
  ["arrows stop at the ends", { loop: false }, ["key Tab", "key Tab", left, down, left, "key Escape", "key End", down, right]],
  ["the pointer switches menus once one is open", {}, ["move file", "press edit", "move file", "press file", "press file", "move edit"]],
  ["the pointer passes a disabled trigger", {}, ["press edit", "move view", "wait 150", "move help", "move view", "move after", "move help", "move view", "key Escape", "move help"]],
  ["the pointer cuts a corner on its way into a menu", {}, ["press file", "move 156,72", "move 176,112"]],
  ["the pointer rests on another trigger on its way", {}, ["press file", "move 170,80", "wait 150"]],
  ["another menu closes the submenu too", {}, ["press file", "press recent", "move edit"]],
  ["press on one, let go in another", {}, ["move file", "down", "move edit", "wait 250", "move redo", "up"]],
  ["tab goes on past the bar", {}, ["press file", "move edit", "wait 150", "key Tab", "key Shift+Tab", "press edit", "key Shift+Tab"]],
  ["modal", { modal: true }, ["press file", "move edit", "wait 150", "press after", "press edit"]],
  ["all disabled", { disabled: true }, ["key Tab", "key Tab", right, "key Enter", "press edit", down]],
  ["from top to bottom", { orientation: "vertical" }, ["key Tab", "key Tab", down, right, right, left, "key ArrowUp", right, down, right, left, left, "press file", "move edit"]],
  ["from right to left", { rtl: true }, ["key Tab", "key Tab", left, down, left, right, right]],
]

const style = `
  button[data-part] { padding: 0; margin: 0; border: 0; }
  [role=menu] { margin: 0; padding: 4px; border: 0; width: 140px; outline: 0; }
  [data-row] { height: 24px; white-space: nowrap; overflow: hidden; }
`

export default { cases, style }
