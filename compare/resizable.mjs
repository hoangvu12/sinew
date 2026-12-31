const style = `
  button { padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before], [data-part=after], [data-part=group] { position: absolute; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=group] { left: 40px; top: 40px; width: 404px; height: 204px; }
  [data-slot=resizable] { height: 100%; }
  [data-slot=resizable-panel] { overflow: hidden; }
  [role=separator][data-orientation=horizontal] { width: 4px; }
  [role=separator][data-orientation=vertical] { height: 4px; }
`

const cases = [
  ["escape puts it back, and focus stays", { panels: ["a", "b"] }, ["press in-a", "move 242,100", "down", "move 282,100", "key Escape", "move 246,100", "up", "key Tab"]],
  ["keys move it, and it is saved when they come up", { panels: ["a", "b"], step: 2, largeStep: 20 }, ["press before", "key Tab", "key Tab", "key ArrowRight", "key ArrowDown", "key Control+ArrowRight", "key Shift+ArrowLeft", "hold ArrowRight", "hold ArrowRight", "release ArrowRight", "hold ArrowRight", "hold ArrowLeft", "release ArrowLeft", "key Home", "key End", "key Enter", "hold ArrowLeft", "key Tab"]],
  ["a panel folds when it is dragged past half the way", { panels: ["a min=20 folds=5", "b"] }, ["press before", "key Tab", "key Tab", "move 242,100", "down", "move 102,100", "move 98,100", "move 82,100", "move 90,100", "move 94,100", "move 82,100", "move 62,100", "up", "move 20,300", "key Shift+Tab", "key Tab", "key Enter", "key Enter", "key ArrowRight", "key ArrowLeft"]],
  ["a panel that starts folded to nothing", { panels: ["a", "b start=40 min=30 folds=0"], saved: [100, 0] }, ["press before", "key Tab", "key Tab", "key Tab", "key Shift+Tab", "key Enter"]],
  ["a double press puts it back", { panels: ["a", "b", "c"], saved: [30, 30, 40] }, ["move 160,100", "down", "move 164,100", "up", "wait 500", "press 164,100", "move 283,100", "down", "move 287,100", "up", "double 287,100"]],
  ["two handles side by side", { panels: ["a", "b start=0", "c"] }, ["move 241,100", "move 246,100", "down", "move 286,100", "up"]],
  ["a handle that is off keeps the panels past it", { panels: ["a", "b min=10 folds=0", "c"], handlesOff: [1] }, ["move 306,100", "press before", "key Tab", "key Tab", "key Tab", "key Tab", "key Shift+Tab", "key Shift+Tab", "key Enter", "move 309,100"]],
  ["from the right", { panels: ["a start=25", "b"], rtl: true }, ["move 342,100", "down", "move 302,100", "up", "press before", "key Tab", "key Tab", "key ArrowRight", "key ArrowLeft"]],
  ["stacked", { panels: ["a", "b"], orientation: "vertical" }, ["move 100,142", "down", "move 100,182", "up", "press before", "key Tab", "key Tab", "key ArrowUp", "key ArrowLeft"]],
  ["handles that meet move together", { panels: ["a", "b", "c", "d"], nested: true }, ["move 140,142", "down", "move 160,182", "up", "move 160,80", "down", "move 164,100", "up", "move 200,182", "down", "move 200,142", "up", "move 344,142"]],
  ["from code", { panels: ["a start=40 min=20 folds=5", "b", "c"] }, ["collapse a", "collapse a", "size c 45", "expand a", "expand b", "size a 80px", "set 10+20+30", "set 10+90"]],
  ["panels come and go", { panels: ["a start=20", "b", "c"] }, ["panels a start=20;c", "move 174,100", "down", "move 178,100", "up", "double 178,100", "move 20,300", "panels a start=20;d start=25;c", "panels e start=20;f"]],
  ["there is no room at first", { panels: ["a", "b"], wide: 0 }, ["wide 404", "move 242,100", "down", "move 282,100", "up"]],
  ["disabled in a drag", { panels: ["a", "b"] }, ["press before", "move 242,100", "down", "move 250,100", "disable", "move 290,100", "up", "move 246,100", "key Tab", "key Tab"]],
]

export default { cases, style }
