const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=inner] { width: 90px; height: 50px; }
  [data-frame] { position: absolute; left: 100px; top: 60px; width: 440px; height: 320px; overflow-y: auto; }
  [data-exits] [data-ending-style] { opacity: 0; transition: opacity 300ms; }
`

const cases = [
  ["a panel in a corner", {}, ["press feedback", "key Tab", "key Tab", "key Shift+Tab", "key Escape", "key Enter", "press send", "press feedback", "press after"]],
  ["its trigger goes away", {}, ["press feedback", "gone now", "key Tab", "key Escape"]],
  ["the page around the frame stays usable", { modal: "trap-focus", stays: true }, ["press trigger", "key Shift+Tab", "key Tab", "press under", "key Tab", "press after", "key Escape"]],
  ["a press on the page closes it", { modal: "trap-focus" }, ["press trigger", "press after", "press trigger", "press under"]],
  ["modal", {}, ["press trigger", "press after", "press trigger", "press under", "press trigger", "press first", "press feedback", "press trigger", "press close"]],
  ["another popup opens from it", { modal: "trap-focus", stays: true }, ["press trigger", "press nest", "press deep", "key Escape", "key Escape"]],
  ["escape closes the one opened last", { modal: "trap-focus", stays: true }, ["press trigger", "press feedback", "key Escape", "key Escape", "key Escape"]],
  ["it scrolls with its frame", { modal: "trap-focus", scrolls: true }, ["press trigger", "move first", "wheel 30", "key Escape"]],
  ["it leaves with an animation", { modal: "trap-focus", exits: true }, ["press trigger", "key Escape", "press under", "wait 500", "press under"]],
]

export default { cases, style }
