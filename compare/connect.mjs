const style = `
  [data-part] { position: absolute; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=step] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 0; }
  [data-part=ant-out] { left: 100px; top: 100px; }
  [data-part=bee-in] { left: 300px; top: 80px; }
  [data-part=cat-in] { left: 300px; top: 130px; }
  [data-part=dog-in] { left: 140px; top: 300px; }
  [data-part=eel-in] { left: 500px; top: 100px; }
  [data-part=eel-out] { left: 540px; top: 100px; }
`

const cases = [
  ["the mouse draws a line that snaps to the nearest port that takes it", {}, ["move ant-out", "down", "move 281,90", "move 285,117", "move 310,113", "move 550,111", "move 510,111", "up", "press ant-out"]],
  ["a line let go in the open or called off", {}, ["key Tab", "move ant-out", "down", "move 310,90", "move 400,300", "up", "move ant-out", "down", "move 310,90", "key Enter", "up", "move ant-out", "down", "move 310,90", "key Escape", "move 310,92", "up", "move ant-out", "down", "move 310,90", "window inactive"]],
  ["the keyboard points the line at the nearest port that way", {}, ["key Tab", "key ArrowRight", "type c", "key Enter", "key ArrowRight", "key ArrowDown", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowUp", "type x", "key Enter", "type c", "key ArrowDown", "key ArrowUp", "key ArrowDown", "key Space", "type c", "key Escape", "type c", "key Tab"]],
  ["code starts, points, connects and calls off", {}, ["start bee-in", "aim bee-in", "start eel-out", "make", "start eel-out", "aim eel-in", "aim dog-in", "aim ", "aim cat-in", "make", "start ant-out", "cancel"]],
  ["a snap of its own size, and a refused connection", { radius: 60, refuse: true }, ["move ant-out", "down", "move 200,290", "up", "start ant-out", "aim cat-in", "make"]],
]

export default { cases, style }
