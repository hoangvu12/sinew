const tab = "key Tab"
const back = "key Shift+Tab"
const down = "key ArrowDown"
const up = "key ArrowUp"
const left = "key ArrowLeft"
const right = "key ArrowRight"
const away = "move 40,300"

const waits = { delay: 300, closeDelay: 300 }

const cases = [
  ["the pointer opens one and leaves", waits, ["move guides", away, "wait 600", "move guides", "wait 450", "move intro", "wait 450", away, "move guides", "wait 450", away, "wait 300", "move guides", away, "wait 900", "move guides"]],
  ["the pointer goes along the triggers", waits, ["move guides", "wait 450", "move parts", "move off", "wait 450", "move more", "move docs", "wait 450"]],
  ["the pointer crosses a trigger to its panel", { ...waits, tall: true }, ["move 150,62", "wait 450", "move 290,125", "wait 450", "key Escape", "move 150,62", "wait 450", "move 230,98", "wait 150"]],
  ["a press keeps what the pointer opened", waits, ["move guides", "wait 450", "press guides", away, "wait 450", "press guides", "press guides", "press parts", "press docs", "press more", "press 40,300", "press off"]],
  ["a press moves to another", waits, ["move guides", "wait 450", "press parts", away, "wait 450", "move guides", "wait 450", away, "wait 450"]],
  ["keys while the pointer rests", waits, ["move guides", "wait 450", "key Escape", "wait 450", "key Enter", "key Escape", away, "wait 700", "move guides", "wait 450", "key Enter"]],
  ["tab goes through the open panel", {}, [tab, tab, "key Enter", tab, tab, tab, back, back, back, "key Space", tab, tab, "key Enter", tab, "key Escape"]],
  ["focus leaves the menu", {}, [tab, tab, "key Enter", back, "press more", tab, tab, tab]],
  ["arrows along the triggers and in a panel", {}, [tab, tab, left, right, right, right, right, left, "key Home", "key End", "key Home", down, down, down, up, right, left, "key End", "key Home", "key Shift+End", "key Escape", down]],
  ["arrows in a field stay there", {}, [tab, tab, "key End", down, down, tab, up]],
  ["a link closes it", {}, ["press guides", "press setup", "press intro", "press parts", tab, "key Enter", down]],
  ["a link that stays", { closeOnSelect: false }, ["press parts", "press menu", "press tabs"]],
  ["a link opened elsewhere", {}, ["press guides", "hold Control", "press intro", "release Control"]],
  ["the pointer takes the panel focus is in", waits, ["press guides", tab, away, "wait 450", "move parts"]],
  ["focus in the panel keeps it", waits, ["move guides", "wait 450", "press setup", away, "wait 450"]],
  ["only presses open", { openOnHover: false }, ["move guides", "wait 150", "press guides", "move parts", "wait 150", away, "wait 150"]],
  ["from top to bottom", { orientation: "vertical", ...waits }, [tab, tab, down, down, up, up, right, down, "key Escape", "move guides", "wait 450", "move parts"]],
  ["from right to left", { rtl: true, ...waits }, [tab, tab, left, right, left, left, down, left, right, "key Escape", "move guides", "wait 450"]],
  ["the current page", { current: true, follow: true, ...waits }, ["press guides", "press guides", "move docs", away, "wait 450", "move more", "wait 450", "move docs", "wait 450", away]],
  ["from code", {}, ["open parts", "open docs", "open nothing", "open guides", "shut", "focus", "focus more"]],
  ["the window loses focus", {}, ["press guides", "window away", "window active"]],
  ["one inside another", { nested: true }, ["press parts", "press overlays", "press forms", "press field", "wait 400", "press parts", "press overlays", tab, "key Escape", down, "key Escape", "wait 400", "press parts", "press forms", "press guides"]],
  ["one inside another, by pointer", { nested: true, ...waits }, ["move parts", "wait 450", "move overlays", "wait 450", "move dialog", "wait 450", "move 600,300", "wait 450"]],
  ["panels that slide", { slides: true, animated: true }, ["press guides", "wait 20", "press parts", "wait 60", "wait 400", "press guides", "wait 60", "press more", "wait 60", "wait 400", "key Escape", "wait 60", "wait 400"]],
]

const style = `
  button[data-part], input[data-part] { padding: 0; margin: 0; border: 0; }
  a { display: block; }
  ul { margin: 0; padding: 0; list-style: none; }
  [data-slot=navigation-menu-viewport] { margin: 0; padding: 0; border: 0; overflow: hidden; width: var(--viewport-width); height: var(--viewport-height); }
  [data-slot=navigation-menu-content] { margin: 0; padding: 0; border: 0; position: absolute; overflow: visible; }
  [data-slot=navigation-menu-viewport] > [data-slot=navigation-menu-content] { top: 0; inset-inline-start: 0; }
  [data-slides] [data-slot=navigation-menu-content][data-ending-style], [data-slides] [data-slot=navigation-menu-viewport][data-ending-style] { opacity: 0; transition: opacity 200ms; }
`

export default { cases, style }
