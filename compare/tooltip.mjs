const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=menu] { width: 100px; height: 60px; }
  [data-part$=tip] { width: 80px; height: 24px; }
`

const cases = [
  ["the pointer rests on it", {}, ["move save", "wait 300", "wait 500", "move 250,140", "wait 100", "move 40,300", "wait 100"]],
  ["the next one opens at once", {}, ["move save", "wait 800", "move copy", "wait 50", "move 40,300", "wait 100", "move save", "wait 50", "move 40,300", "wait 600", "move save", "wait 100"]],
  ["the keyboard reaches it", {}, ["key Tab", "key Tab", "key Tab", "key Escape", "key Shift+Tab", "key Shift+Tab"]],
  ["a press closes it until the pointer leaves", {}, ["move save", "wait 800", "press save", "wait 800", "move 40,300", "wait 600", "move save", "wait 100", "press save", "wait 800"]],
  ["a press leaves it open", { closeOnPress: false }, ["move save", "wait 800", "press save", "move 40,300", "wait 100"]],
  ["a press opens it", { toggleable: true }, ["press save", "press save", "move save", "wait 800", "press save", "move 40,300", "wait 100", "press 40,300"]],
  ["disabled", { disabled: true }, ["move save", "wait 800", "key Tab", "key Tab"]],
  ["the pointer leaves one the keyboard opened", {}, ["key Tab", "key Tab", "move save", "wait 50", "move 40,300", "wait 100"]],
  ["on a button that opens a popover", { both: true }, ["move more", "wait 800", "press more", "wait 800", "move save", "wait 800", "press save"]],
  ["another window comes to the front", {}, ["key Tab", "key Tab", "window inactive", "window active", "move save", "wait 800", "window inactive"]],
]

export default { cases, style }
