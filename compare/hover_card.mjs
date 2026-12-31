const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=popup] { width: 150px; height: 80px; }
  [data-part=inner] { width: 90px; height: 50px; }
`

const cases = [
  ["the pointer rests on it", {}, ["move link", "wait 300", "wait 500", "move follow", "wait 500", "move 40,300", "wait 100", "wait 250"]],
  ["escape gives focus back and leaves it closed", {}, ["key Tab", "key Tab", "wait 800", "key Tab", "key Escape", "wait 800"]],
  ["tab passes one with nothing to focus", { empty: true }, ["key Tab", "key Tab", "wait 800", "key Tab"]],
  ["one inside another", {}, ["move link", "wait 800", "move team", "wait 800", "move join", "move 250,283", "wait 500", "move follow", "wait 500", "move 40,300", "wait 500"]],
]

export default { cases, style }
