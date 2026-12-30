const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=popup] { width: 150px; height: 110px; }
  [data-part=inner] { width: 90px; height: 50px; }
`

const cases = [
  ["tab goes through it and on to the page", {}, ["press trigger", "key Tab", "key Tab", "key Tab", "key Tab", "press trigger", "key Shift+Tab", "key Shift+Tab"]],
  ["escape, its trigger and a close part close it", {}, ["key Tab", "key Tab", "key Enter", "key Escape", "press trigger", "press trigger", "press trigger", "press close"]],
  ["a press outside closes it and keeps focus where it lands", {}, ["press trigger", "press 40,300", "press trigger", "press after", "press trigger", "press title"]],
  ["another trigger takes it over", {}, ["press trigger", "press other", "press other", "press trigger"]],
  ["modal", { modal: true }, ["press trigger", "key Tab", "key Tab", "key Tab", "key Shift+Tab", "press after", "press trigger", "press trigger"]],
  ["modal to the keyboard only", { modal: "trap-focus" }, ["press trigger", "key Shift+Tab", "press after"]],
  ["one inside another", {}, ["press trigger", "press nest", "key Escape", "press nest", "press first", "press nest", "press 40,300", "press trigger", "press nest", "press close"]],
  ["tab from one inside another", {}, ["press trigger", "press nest", "key Tab", "key Tab", "key Tab"]],
  ["hover", { openOnHover: true, closeDelay: 200 }, ["move trigger", "wait 50", "move 40,300", "wait 400", "move trigger", "wait 400", "move 40,300", "wait 50", "wait 300", "move trigger", "wait 400", "move first", "wait 300", "press first", "move 40,300", "wait 300", "key Escape"]],
  ["hover crosses to the popup, and a press keeps it", { openOnHover: true, side: "right" }, ["move trigger", "wait 400", "move 303,150", "wait 100", "move first", "wait 100", "move trigger", "press trigger", "move 40,300", "wait 100", "press trigger"]],
  ["hover moves to another trigger", { openOnHover: true }, ["move trigger", "wait 400", "move other", "wait 100", "wait 400"]],
  ["it may not be dismissed", { dismissible: false }, ["press trigger", "key Escape", "press 40,300", "press after", "press trigger"]],
  ["focus moves with a ring from the keyboard only", { ring: true }, ["press trigger", "press close", "key Enter", "key Escape", "press 40,300", "press trigger", "press 40,300"]],
  ["nothing inside takes focus", { empty: true }, ["press trigger", "key Shift+Tab", "key Tab", "key Tab"]],
  ["tab passes a group at once", { grouped: true }, ["press trigger", "key ArrowRight", "key Tab", "key Shift+Tab", "key Shift+Tab"]],
  ["it leaves focus alone", { initialFocus: "none" }, ["press trigger", "key Tab", "key Escape"]],
  ["another window comes to the front", {}, ["press trigger", "window inactive", "window active", "key Escape"]],
  ["its arrow stays off the corners", { trigger: [624, 200, 16, 32] }, ["press trigger"]],
  ["a shortcut", {}, ["press before", "key Control+i", "key Control+i"]],
  ["without a title", { untitled: true }, ["press trigger"]],
  ["its trigger goes away", {}, ["press trigger", "gone trigger"]],
  ["beside its trigger", { side: "left", align: "end", trigger: [400, 300, 60, 32] }, ["press trigger"]],
]

export default { cases, style }
