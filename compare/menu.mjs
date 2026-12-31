const style = `
  button[data-part] { padding: 0; margin: 0; border: 0; }
  [role=menu] { margin: 0; padding: 4px; border: 0; width: 140px; outline: 0; max-height: var(--available-height); overflow-y: auto; }
  [data-row] { height: 24px; white-space: nowrap; overflow: hidden; }
  [data-part=line] { height: 9px; }
  [data-part=dialog] { margin: 0; padding: 0; border: 0; }
`

const cases = [
  ["each key opens it at one end, and closing gives focus back", {}, ["key Tab", "key Tab", "key Enter", "key Escape", "key Space", "key Escape", "key ArrowDown", "key Escape", "key ArrowUp", "key Escape", "key Control+m", "key Control+m"]],
  ["arrows go through every item and around", {}, ["key Tab", "key Tab", "key Enter", "key ArrowUp", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key Enter", "key End", "key Home", "key PageDown", "key PageUp", "key ArrowUp"]],
  ["arrows stop at the ends", { loop: false }, ["press trigger", "key ArrowUp", "key ArrowDown", "key ArrowUp", "key ArrowUp"]],
  ["submenus with the keyboard", {}, ["press trigger", "key ArrowDown", "key ArrowRight", "key ArrowDown", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowDown", "key ArrowLeft", "key Enter", "key Escape", "key ArrowLeft", "key ArrowDown", "key ArrowLeft", "key Space", "key Escape", "key Enter", "key Enter"]],
  ["submenus with the pointer", {}, ["press trigger", "move new", "move recent", "wait 150", "move more", "wait 150", "move deep", "move recent", "wait 150", "move share", "wait 150", "move mail", "move 600,300", "wait 200", "key ArrowLeft", "move new", "move 100,300"]],
  ["the pointer cuts a corner on its way to a submenu", {}, ["press trigger", "move 240,130", "wait 150", "move 340,170"]],
  ["the pointer rests on the way to a submenu, or turns around", {}, ["press trigger", "move 240,130", "wait 150", "move 300,150", "wait 30", "wait 150", "move 240,130", "wait 150", "move 300,150", "move 250,152"]],
  ["a hovered submenu takes keys from its item", {}, ["press trigger", "move recent", "wait 150", "type b", "key ArrowLeft", "move 215,117", "wait 150", "key Escape", "wait 150", "key ArrowRight", "key ArrowLeft", "move 220,119", "wait 150", "key ArrowRight"]],
  ["pressing a submenu's item", {}, ["press trigger", "press recent", "press recent", "press more", "press deeper"]],
  ["a disabled submenu", { subDisabled: true }, ["press trigger", "move recent", "wait 150", "press recent", "key ArrowRight", "key Enter"]],
  ["choosing", {}, ["press trigger", "press delete", "press zoom", "key Enter", "press new", "press trigger", "key End", "key Space", "key Escape"]],
  ["checks and choices", {}, ["press trigger", "press bold", "key Enter", "press date", "press wrap", "key Enter", "key End", "press name", "press trigger", "press date"]],
  ["a refused check", { refuse: "bold" }, ["press trigger", "press bold"]],
  ["typing", {}, ["press trigger", "type d", "type d", "wait 600", "type s", "type a", "wait 600", "type n", "type a", "wait 600", "type z", "type x", "key Space"]],
  ["press, drag and release", {}, ["move trigger", "down", "move new", "wait 250", "up", "move trigger", "down", "move recent", "wait 250", "move beta", "up", "move trigger", "down", "move delete", "wait 250", "up", "key Escape", "move trigger", "down", "move 600,300", "wait 250", "up", "move trigger", "down", "move new", "up"]],
  ["pressing the trigger and beside it", {}, ["press trigger", "press trigger", "press trigger", "press other", "press other", "press trigger", "press recent", "press 600,300"]],
  ["the page beside it stays usable", { modal: false }, ["press trigger", "press recent", "press after", "press trigger", "press 600,300", "press trigger", "press other"]],
  ["modal", { modal: true }, ["press trigger", "key Tab", "press trigger", "press after"]],
  ["tab goes on from the trigger", {}, ["press trigger", "key Tab", "key Shift+Tab", "key Enter", "key ArrowDown", "key ArrowRight", "key Tab"]],
  ["it may not be dismissed", { dismissible: false }, ["press trigger", "key Escape", "press 600,300", "press new"]],
  ["a disabled trigger", { disabled: true }, ["key Tab", "key Tab", "press trigger", "press other"]],
  ["at the pointer", {}, ["press after", "context 100,250", "move new", "context 60,350", "press 100,390", "context 100,250", "context 600,300", "context 100,250", "press new"]],
  ["at the corner of the window", { trigger: [560, 440, 60, 24] }, ["press trigger"]],
  ["at the focused part from the keyboard", {}, ["press inside", "key Shift+F10", "key ArrowDown", "key Escape"]],
  ["shortcuts of items", {}, ["press before", "key Control+n", "key Control+b", "key Control+d", "press trigger", "key Control+n"]],
  ["work that goes on", {}, ["press trigger", "press save", "key Enter", "wait 1100", "fail", "key Enter", "finish", "press trigger", "press save", "key Escape", "press trigger", "finish"]],
  ["an item opens a dialog", {}, ["press trigger", "press ask", "press yes"]],
  ["to the side, at the end", { side: "left", align: "end", trigger: [400, 300, 60, 32] }, ["press trigger"]],
  ["right to left", { rtl: true }, ["press trigger", "key ArrowDown", "key ArrowDown", "key ArrowLeft", "key ArrowRight"]],
  ["a submenu without room beside it", { trigger: [440, 60, 60, 24] }, ["press trigger", "press recent", "press more"]],
  ["longer than the window", { long: true }, ["press trigger", "key ArrowUp", "key Home", "type l", "type l", "move 220,200", "wheel 100", "key ArrowDown"]],
  ["another window comes to the front", {}, ["press trigger", "press recent", "window inactive", "window active"]],
  ["the trigger goes away", {}, ["press trigger", "gone trigger"]],
  ["outlines from the keyboard only", { ring: true }, ["press trigger", "press new", "press trigger", "key ArrowDown", "key Escape"]],
]

export default { cases, style }
