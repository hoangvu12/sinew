const style = `
  button { padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before], [data-part=after] { position: absolute; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=area] { position: absolute !important; left: 40px; top: 40px; width: 200px; height: 104px; }
  [data-part=view] { height: 100%; outline: none; }
  [data-part=inside] { display: block; }
  [data-part=inner] { height: 60px; }
  [data-part=vertical] { width: 12px; }
  [data-part=vertical] > * { width: 12px; }
  [data-part=horizontal] { height: 12px; }
  [data-part=horizontal] > * { height: 12px; }
`

const cases = [
  ["the wheel scrolls it, and its scrollbar goes a while later", { rows: 20 }, ["move 100,80", "wheel 50", "wheel 1000", "wheel -100", "move 100,300", "wait 300", "wait 500"]],
  ["a dragged thumb", { rows: 20, type: "auto" }, ["press before", "key End", "move 235,60", "down", "move 235,80", "move 300,200", "move 300,100", "key Escape", "up", "wait 200", "move 235,60", "down", "move 235,72", "up", "wait 200", "key Tab"]],
  ["a press on the track pages until the thumb is there", { rows: 100, type: "auto" }, ["press 235,110", "wait 200", "down", "wait 300", "wait 1200", "up", "press 235,45", "wait 200", "move 235,140", "down", "wait 200", "move 235,120", "wait 1200", "up"]],
  ["alt jumps to the press and drags", { rows: 13, type: "auto" }, ["move 235,100", "hold Alt", "down", "release Alt", "move 235,110", "up"]],
  ["keys scroll it", { rows: 20, type: "scroll", animated: true }, ["key Tab", "key Tab", "wait 100", "key ArrowDown", "key ArrowDown", "wait 400", "key PageDown", "wait 400", "key ArrowUp", "wait 400", "key Space", "wait 400", "key Shift+Space", "wait 400", "key End", "wait 400", "rows 19", "wait 1200", "key Shift+Space", "wait 400", "key PageUp", "wait 400", "key ArrowUp", "key ArrowUp", "wait 400", "key Home", "wait 1200"]],
  ["a button inside takes the Tab stop, and keys scroll from it", { rows: 20, button: true, type: "auto", animated: true }, ["key Tab", "key Tab", "wait 100", "key ArrowDown", "wait 400", "key Tab", "wait 100", "key Shift+Tab", "wait 100", "key Shift+Tab", "wait 100"]],
  ["it is no Tab stop when everything fits", { rows: 3, wide: 100, type: "always" }, ["key Tab", "key Tab"]],
  ["both ways", { rows: 20, wide: 500, type: "auto" }, ["move 100,80", "wheel 60,0", "wheel 60,40", "wheel -20,0", "move 100,138", "down", "move 120,138", "up", "press 45,138"]],
  ["from the right", { rows: 20, wide: 500, type: "auto", rtl: true, mark: true, animated: true }, ["key Tab", "key Tab", "key ArrowLeft", "wait 400", "key ArrowRight", "wait 400", "wheel -20,0", "wait 400", "move 190,138", "down", "move 170,138", "up", "wait 400"]],
  ["only too wide", { rows: 3, wide: 500, type: "scroll", animated: true }, ["move 100,80", "wheel 60,0", "wait 1200", "wheel 20,0", "wait 500", "wheel 20,0", "wait 600", "wheel 5,0", "move 110,138", "down", "wait 1200", "move 130,138", "up", "wait 1200", "hold Shift", "wheel -60", "release Shift", "wait 600", "end", "wait 600", "start", "wait 600"]],
  ["a wheel turning when the thumb is dragged", { rows: 20, type: "auto", animated: true }, ["move 235,60", "down", "wheel 200", "move 235,64", "wait 400", "up", "wheel 30", "wheel 30", "wait 600"]],
  ["one inside another", { rows: 20, inner: true, type: "auto", animated: true }, ["move 100,60", "wheel 30", "wait 1000", "wheel 100", "wait 1000", "wheel 20", "wait 600", "move 100,130", "wheel -100", "wait 600", "key Tab", "key Tab", "wait 100", "key ArrowUp", "wait 400", "key ArrowUp", "wait 400", "key ArrowDown", "wait 400", "key ArrowDown", "wait 400", "key ArrowUp", "wait 400", "key ArrowUp", "wait 400"]],
  ["it follows the end until it is scrolled up", { rows: 20, stickToEnd: true }, ["rows 25", "move 100,80", "wheel -40", "rows 30", "wheel 60", "rows 32", "wheel 1000", "rows 35", "down", "rows 38", "up", "rows 40", "move 235,138", "down", "rows 42", "move 235,100", "up", "wait 300", "rows 44"]],
  ["to the end and to the start from code", { rows: 20, stickToEnd: true, glides: true, animated: true }, ["move 100,80", "wheel -300", "wait 400", "end", "wait 100", "start", "wait 1000", "end", "end", "wait 160", "wait 600", "rows 26", "wait 100", "end", "wait 64", "wheel -300", "end", "wait 400"]],
]

export default { cases, style }
