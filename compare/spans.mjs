const style = `
  button { position: absolute; left: 0; top: 0; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=down], [data-part=across] { position: absolute; left: 40px; top: 40px; display: flex; }
  [data-part=across] { flex-direction: column; }
  [data-part=down] > div { width: 100px; height: 200px; }
  [data-part=across] > div { width: 200px; height: 40px; }
  [data-over] { position: absolute; left: 0; top: 0; pointer-events: none; }
  [data-over] > div { pointer-events: auto; }
  [data-part=down] [data-over="1"] { left: 100px; }
  [data-part=down] [data-over="2"] { left: 200px; }
  [data-part=across] [data-over="1"] { top: 40px; }
  [data-part=across] [data-over="2"] { top: 80px; }
  [data-span-edge] { position: absolute; }
  [data-part=down] [data-span-edge] { left: 0; width: 100%; height: 6px; }
  [data-part=down] [data-span-edge=start] { top: 0; }
  [data-part=down] [data-span-edge=end] { bottom: 0; }
  [data-part=across] [data-span-edge] { top: 0; width: 6px; height: 100%; }
  [data-part=across] [data-span-edge=start] { inset-inline-start: 0; }
  [data-part=across] [data-span-edge=end] { inset-inline-end: 0; }
`

const spans = ["a mon 2 6", "b mon 10 14", "c tue 5 8", "d wed 2 4 locked"]

const cases = [
  ["a drag moves one along its track and to others", { spans }, ["move 90,80", "down", "move 90,82", "up", "down", "move 90,111", "move 210,112", "move 700,400", "move 210,50", "up", "move 90,152", "down", "move 210,152", "key Escape", "up"]],
  ["edges make one longer and shorter", { spans, minSize: 2, maxSize: 7 }, ["move 90,98", "down", "move 90,134", "move 90,200", "move 90,50", "up", "move 90,142", "down", "move 90,114", "move 90,46", "move 90,230", "up", "move 290,78", "down", "move 290,118", "up"]],
  ["a drag on an empty stretch draws one", { spans, draws: true, size: 3 }, ["move 210,144", "down", "move 210,169", "move 210,128", "up", "press 190,217", "move 210,60", "down", "move 210,72", "key Escape", "up"]],
  ["a click makes none, and nothing is drawn over another", { spans, draws: true, overlap: false }, ["press 190,217", "move 90,124", "down", "move 90,136", "move 90,152", "up", "move 90,72", "down", "move 90,84", "move 90,152", "up", "set b,4,8"]],
  ["keys", { spans }, ["key Tab", "key Tab", "key ArrowDown", "key ArrowUp", "key Shift+ArrowDown", "key Shift+ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowLeft", "key ArrowUp", "key ArrowUp", "key ArrowUp", "key Control+ArrowDown", "key Delete", "press before", "key Tab", "key Backspace"]],
  ["across, from the right", { spans, across: true, rtl: true }, ["move 200,60", "down", "move 168,60", "up", "key ArrowLeft", "key ArrowDown", "key ArrowRight", "move 142,100", "down", "move 118,100", "up"]],
  ["from code", { spans, minSize: 2 }, ["set a,2,9", "set a,1,9", "set a,12,30", "set b,10,11", "set b,3,14", "remove c"]],
]

export default { cases, style }
