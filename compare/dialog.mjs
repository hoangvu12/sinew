const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=popup], [data-part=inner] { position: fixed; inset: 0; margin: auto; width: 200px; height: 120px; }
  [data-part=inner] { width: 90px; height: 50px; }
`

const cases = [
  ["tab stays inside, and focus goes back", {}, ["press trigger", "key Shift+Tab", "key Tab", "key Escape"]],
  ["a press outside counts once it is let go there", {}, ["press trigger", "move first", "down", "move 40,300", "up", "down", "move first", "up", "press after", "press trigger", "press trigger"]],
  ["one inside another", {}, ["press trigger", "press nest", "key Escape", "press nest", "press 40,300", "press nest", "press deep", "press close"]],
  ["beside the page", { modal: false }, ["press trigger", "press after", "key Escape", "press first", "key Escape", "press trigger", "press trigger"]],
  ["tab leaves one beside the page", { modal: false }, ["press trigger", "key Shift+Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab"]],
  ["beside the page, closed by a press there", { modal: false, closeOnOutsidePress: true }, ["press trigger", "press after", "press trigger", "press trigger"]],
  ["only the keyboard kept inside", { modal: "trap-focus" }, ["press trigger", "key Shift+Tab", "press after"]],
  ["it may not be dismissed", { dismissible: false }, ["press trigger", "key Escape", "press 40,300", "press close"]],
  ["a question", { alert: true }, ["press trigger", "press 40,300", "key Escape"]],
  ["it stays while it saves", { slow: true }, ["press trigger", "press save", "key Escape", "press 40,300", "press close", "press nest", "key Escape", "finish now"]],
  ["saving fails", { slow: true }, ["press trigger", "press save", "fail now", "key Escape"]],
  ["opened from code while a part is pressed", {}, ["press before", "key Escape"]],
  ["its trigger goes away", {}, ["press trigger", "gone trigger", "key Escape"]],
  ["another window comes to the front", {}, ["press trigger", "window inactive", "window active", "key Escape"]],
]

export default { cases, style }
