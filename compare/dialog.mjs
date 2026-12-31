const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=popup], [data-part=inner] { position: fixed; inset: 0; margin: auto; width: 200px; height: 120px; }
  [data-part=inner] { width: 90px; height: 50px; }
  [data-viewport][data-part=popup] { position: relative; margin: 0 auto; height: 900px; }
  [data-frame] { position: fixed; inset: 0; overflow-y: auto; }
`

const cases = [
  ["a press outside counts once it is let go there", {}, ["press trigger", "move first", "down", "move 40,300", "up", "down", "move first", "up", "press after", "press trigger", "press trigger"]],
  ["beside the page", { modal: false }, ["press trigger", "press after", "key Escape", "press first", "key Escape", "press trigger", "press trigger"]],
  ["only the keyboard kept inside", { modal: "trap-focus" }, ["press trigger", "key Shift+Tab", "press after"]],
  ["it may not be dismissed", { dismissible: false }, ["press trigger", "key Escape", "press 40,300", "press close"]],
  ["a question", { alert: true }, ["press trigger", "press 40,300", "key Escape"]],
  ["it stays while it saves", { slow: true }, ["press trigger", "press save", "key Escape", "press 40,300", "press close", "press nest", "finish now"]],
  ["opened from code while a part is pressed", {}, ["press before", "key Escape"]],
  ["taller than the window", { tall: true }, ["press trigger", "move 320,240", "wheel 5000", "press save", "press trigger", "press 40,300"]],
  ["tab through one taller than the window", { tall: true, follows: true }, ["press trigger", "key Shift+Tab", "key Shift+Tab", "key Tab", "key Tab"]],
  ["a toast stays usable above it", { toast: true }, ["press trigger", "press toast", "key Escape"]],
  ["its trigger goes away", {}, ["press trigger", "gone trigger", "key Escape"]],
  ["another window comes to the front", {}, ["press trigger", "window inactive", "window active", "key Escape"]],
]

export default { cases, style }
