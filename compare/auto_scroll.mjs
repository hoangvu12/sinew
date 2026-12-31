const style = `
  [data-part] { position: absolute; margin: 0; padding: 0; }
  [data-part=grip] { left: 600px; top: 0; width: 20px; height: 20px; }
  [data-part=header] { left: 0; top: 20px; width: 300px; height: 30px; }
  [data-part=board] { left: 0; top: 60px; width: 420px; height: 368px; overflow-y: auto; }
  [data-part=board]::-webkit-scrollbar, [data-part=list]::-webkit-scrollbar, [data-part=short]::-webkit-scrollbar { display: none; }
  [data-part=tall] { left: 0; top: 0; width: 1px; height: 600px; }
  [data-part=list] { left: 40px; top: 64px; width: 200px; height: 280px; overflow-y: auto; }
  [data-part=short] { left: 440px; top: 100px; width: 120px; height: 60px; overflow-y: auto; }
  [data-part=columns] { left: 40px; top: 100px; width: 300px; height: 200px; overflow-x: auto; overflow-y: hidden; }
  [data-part=wide] { left: 0; top: 0; width: 700px; height: 1px; }
  [data-part=column] { left: 100px; top: 0; width: 240px; height: 200px; overflow-y: auto; }
  [data-part=columns]::-webkit-scrollbar, [data-part=column]::-webkit-scrollbar { display: none; }
  [data-row] { height: 40px; }
`

const grab = ["move grip", "down"]

const cases = [
  ["a list that is at its end lets the one around it scroll", {}, [...grab, "move 140,396", "frames 14", "frames 4", "move 300,240", "frames 2", "move 300,84", "frames 2"]],
  ["held past its edge a list goes on, in line with it and over nothing else", {}, [...grab, "move 140,240", "frames 1", "move 140,412", "frames 3", "move 300,370", "frames 2", "move 140,412", "frames 2", "move 140,-20", "frames 2", "move 140,30", "frames 2", "move 610,30", "move 610,412", "move 140,412", "frames 2"]],
  ["a short list keeps a calm middle", {}, [...grab, "move 500,125", "frames 2", "move 500,150", "frames 2"]],
  ["an edge of its own, a speed of its own, and a header over the list", { edge: 20, speed: 10, covered: 30 }, [...grab, "move 140,380", "frames 2", "move 140,394", "frames 3", "move 140,164", "frames 2", "move 500,150", "frames 2"]],
  ["it stops with the drag, and the next one starts afresh", {}, [...grab, "move 140,372", "frames 1", "up", "frames 2", "move grip", "down", "move 610,440", "move 140,440", "frames 2"]],
  ["a list that goes down in a board that goes across", { columns: true, edge: 48, speed: 18, covered: 24 }, [...grab, "move 250,200", "frames 2", "move 324,200", "frames 2", "move 324,284", "frames 2", "move 324,400", "frames 2", "move 250,108", "frames 2", "move 72,108", "frames 2", "move 500,150", "frames 2"]],
]

export default { cases, style }
