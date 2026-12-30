const style = `
  button { position: absolute; left: 40px; width: 100px; height: 40px; padding: 0; border: 0; }
  [data-part=hold] { top: 40px; }
  [data-part=step] { top: 100px; }
  [data-part=after] { top: 160px; }
`

const cases = [
  ["moving away cancels a press until it is held", {}, ["move hold", "down", "move 58,60", "move 75,60", "up", "down", "wait 700", "move 300,300", "up", "move 44,60", "down", "move 37,60", "up"]],
  ["Space and Enter press it, and Escape lets go", {}, ["key Tab", "key Space", "key Control+Enter", "hold Enter", "move 300,300", "wait 700", "release Enter", "hold Space", "key Escape", "hold Space", "release Space"]],
  ["focus or the window going elsewhere cancels it", {}, ["key Tab", "hold Space", "key Tab", "release Space", "move hold", "down", "window inactive"]],
  ["disabling it stops the repeats", { repeat: 200 }, ["move hold", "down", "wait 580", "disable", "wait 400", "up", "down", "up"]],
  ["a step at once, and more while held on the part", {}, ["press step", "down", "move 300,300", "wait 600", "move step", "wait 340", "move 300,300", "up", "hold Enter", "wait 680", "release Enter"]],
  ["steps end at a bound, and start again with the next press", { stopAt: 2 }, ["move step", "down", "wait 1000", "up", "key Enter", "activate step", "activate hold"]],
]

export default { cases, style }
