const style = `
  button { padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before], [data-part=after] { position: absolute; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=area] { position: absolute !important; left: 40px; top: 40px; width: 200px; height: 104px; }
  [data-part=view] { height: 100%; outline: none; }
  [data-part=inside] { display: block; }
  [data-part=vertical] { width: 12px; }
  [data-part=vertical] > * { width: 12px; }
  [data-part=horizontal] { height: 12px; }
  [data-part=horizontal] > * { height: 12px; }
`

const cases = [
  ["the wheel scrolls it, and its scrollbar goes a while later", { rows: 20 }, ["move 100,80", "wheel 50", "wheel 1000", "wheel -100", "move 100,300", "wait 300", "wait 500"]],
  ["a dragged thumb", { rows: 20, type: "auto" }, ["press before", "move 235,60", "down", "move 235,80", "move 300,200", "move 300,100", "key Escape", "up", "wait 200", "move 235,60", "down", "move 235,72", "up", "wait 200", "key Tab"]],
  ["a press on the track pages until the thumb is there", { rows: 100, type: "auto" }, ["move 235,110", "down", "wait 300", "wait 1200", "up", "press 235,45"]],
  ["alt jumps to the press and drags", { rows: 13, type: "auto" }, ["move 235,100", "hold Alt", "down", "release Alt", "move 235,110", "up"]],
  ["keys scroll it", { rows: 20, type: "scroll", animated: true }, ["key Tab", "key Tab", "wait 100", "key ArrowDown", "wait 400", "key PageDown", "wait 400", "key ArrowUp", "wait 400", "key Space", "wait 400", "key Shift+Space", "wait 400", "key End", "wait 400", "key PageUp", "wait 400", "key Home", "wait 1200"]],
  ["a button inside takes the Tab stop, and keys scroll from it", { rows: 20, button: true, type: "auto", animated: true }, ["key Tab", "key Tab", "wait 100", "key ArrowDown", "wait 400", "key Tab", "wait 100", "key Shift+Tab", "wait 100", "key Shift+Tab", "wait 100"]],
  ["it is no Tab stop when everything fits", { rows: 3, type: "always" }, ["key Tab", "key Tab"]],
  ["both ways", { rows: 20, wide: 500, type: "auto" }, ["move 100,80", "wheel 60,0", "wheel 60,40", "move 100,135", "down", "move 120,135", "up", "press 45,135"]],
  ["from the right", { rows: 3, wide: 500, type: "auto", rtl: true }, ["move 100,80", "wheel -60,0", "move 200,135", "down", "move 180,135", "up", "press 45,135"]],
  ["it follows the end until it is scrolled up", { rows: 20, stickToEnd: true }, ["rows 25", "move 100,80", "wheel -40", "rows 30", "wheel 60", "rows 32", "wheel 1000", "rows 35"]],
  ["to the end and to the start from code", { rows: 20, stickToEnd: true, glides: true, animated: true }, ["move 100,80", "wheel -300", "end", "rows 24", "wait 900", "rows 26", "wait 100", "start", "wait 1000"]],
]

export default { cases, style }
