const cases = [
  ["a rectangle", {}, ["move 50,30", "down", "move 52,31", "move 130,90", "move 230,330", "move 150,75", "up"]],
  ["to the left and up", {}, ["move 330,110", "down", "move 130,50", "up"]],
  ["Shift adds to it", {}, ["move 50,30", "hold Shift", "down", "move 150,130", "up"]],
  ["Escape lets go", {}, ["key Tab", "move 50,30", "down", "move 130,90", "key Escape", "move 230,330", "up"]],
  ["a press on an item", {}, ["move 70,50", "down", "move 230,330", "up"]],
]

const style = `
  [data-part=board] { position: absolute; left: 40px; top: 20px; width: 300px; height: 200px; }
`

export default { cases, style }
