const style = `
  [data-part] { position: absolute; margin: 0; padding: 0; }
  [data-part=grip] { left: 600px; top: 0; width: 20px; height: 20px; }
  [data-part=header] { left: 0; top: 20px; width: 300px; height: 30px; }
  [data-part=board] { left: 0; top: 60px; width: 420px; height: 368px; overflow-y: auto; }
  [data-part=board]::-webkit-scrollbar, [data-part=list]::-webkit-scrollbar, [data-part=short]::-webkit-scrollbar { display: none; }
  [data-part=tall] { left: 0; top: 0; width: 1px; height: 600px; }
  [data-part=list] { left: 40px; top: 64px; width: 200px; height: 280px; overflow-y: auto; }
  [data-part=short] { left: 440px; top: 100px; width: 120px; height: 60px; overflow-y: auto; }
  [data-row] { height: 40px; }
`

const grab = ["move grip", "down"]

const cases = [
  ["faster the closer to the edge, until the end, and it finds the row under a mouse that rests", {}, [...grab, "move 140,240", "frames 3", "move 140,364", "frames 2", "move 140,372", "frames 3", "frames 50", "move 140,132", "frames 2", "frames 20"]],
  ["a list that is at its end lets the one around it scroll", {}, [...grab, "move 140,396", "frames 14", "frames 4", "move 300,240", "frames 2", "move 300,84", "frames 2"]],
  ["held past its edge a list goes on, in line with it and over nothing else", {}, [...grab, "move 140,240", "frames 1", "move 140,412", "frames 3", "move 300,370", "frames 2", "move 140,412", "frames 2", "move 140,-20", "frames 2", "move 140,30", "frames 2", "move 610,30", "move 610,412", "move 140,412", "frames 2"]],
  ["a short list keeps a calm middle", {}, [...grab, "move 500,125", "frames 2", "move 500,150", "frames 2"]],
  ["an edge of its own, a speed of its own, and a header over the list", { edge: 20, speed: 10, covered: 30 }, [...grab, "move 140,380", "frames 2", "move 140,394", "frames 3", "move 140,164", "frames 2"]],
  ["it stops with the drag, and the next one starts afresh", {}, [...grab, "move 140,372", "frames 1", "up", "frames 2", "move grip", "down", "move 610,440", "move 140,440", "frames 2"]],
]

export default { cases, style }
