const style = `
  [data-part=before], [data-part=after] { position: absolute; left: 0; top: 0; width: 60px; height: 40px; padding: 0; border: 0; }
  [data-part=after] { left: 100px; }
  [data-slot=toast-region] { box-sizing: border-box; width: 300px; height: var(--toast-front-height); margin: 20px; padding: 0; --dir: -1; }
  [data-slot=toast-region][data-side=top] { --dir: 1; }
  [data-slot=toast-region][data-align=center] { margin-inline: 0; }
  [data-slot=toast-region][data-expanded] { height: calc(var(--toast-stack-height) + (var(--toast-count) - 1) * 10px); }
  [data-slot=toast] { --y: calc(var(--dir) * var(--toast-index) * 10px); position: absolute; inset-inline: 0; z-index: calc(100 - var(--toast-index)); overflow: hidden; padding: 10px; height: var(--toast-height); outline: 0; translate: var(--toast-swipe-x, 0px) calc(var(--y) + var(--toast-swipe-y, 0px)); user-select: none; }
  [data-side=bottom] [data-slot=toast] { bottom: 0; }
  [data-side=top] [data-slot=toast] { top: 0; }
  [data-slot=toast]:not([data-front], [data-expanded]) { height: var(--toast-front-height); }
  [data-slot=toast][data-expanded] { --y: calc(var(--dir) * (var(--toast-offset) + var(--toast-index) * 10px)); }
  [data-slot=toast][data-ending-style] { opacity: 0; transition: opacity 300ms; }
  [data-slot=toast-title], [data-slot=toast-description] { height: 20px; overflow: hidden; }
  [data-slot=toast] button { position: absolute; top: 10px; width: 60px; height: 20px; padding: 0; border: 0; }
  [data-slot=toast-action] { right: 80px; }
  [data-slot=toast-close] { right: 10px; }
  [data-slot=toast-progress] { width: 100%; animation: bar var(--toast-duration) linear; }
  [data-slot=toast-progress][data-paused] { animation-play-state: paused; }
  @keyframes bar { to { width: 0; } }
`

const cases = [
  ["a stack opens under the mouse, and the oldest waits for room", {}, ["show one,two,three,four", "wait 200", "move four", "move 400,415", "press three-close", "wait 100", "wait 400", "move 40,400", "dismiss four", "wait 500", "dismiss", "wait 500"]],
  ["one closed under the mouse keeps the stack open until it is gone", {}, ["show one,two,three", "wait 200", "move two", "dismiss one", "move 40,400", "wait 400", "move two", "press two-close", "move 40,400", "wait 400"]],
  ["its time goes on when nothing may stop it", { pauseOnHover: false, pauseOnWindowBlur: false }, ["show quick", "wait 200", "move quick", "wait 900", "move 40,400", "show quick", "window inactive", "wait 800"]],
  ["one that waits keeps the time it has left", { maxVisible: 1 }, ["show quick", "wait 300", "show brief", "wait 500", "wait 350", "wait 500"]],
  ["swiped away to the side", {}, ["show one,two", "wait 200", "move 500,410", "down", "move 506,410", "move 460,430", "move 530,440", "wait 100", "up", "move 500,410", "down", "move 545,410", "wait 100", "up", "wait 400"]],
  ["swiped down, and with a flick", {}, ["show one,two", "wait 200", "move 400,430", "down", "move 404,410", "move 400,445", "move 400,475", "up", "wait 400", "move 400,440", "down", "flick 435,440", "wait 400"]],
  ["swiped where it can't go", { side: "top", align: "center" }, ["show firm,one", "wait 200", "move 300,40", "down", "move 380,40", "move 300,130", "up", "move 300,40", "down", "move 380,20", "move 300,130", "wait 100", "up", "down", "move 300,-10", "wait 100", "up", "wait 400", "move 300,40", "down", "move 300,0", "up", "wait 400", "move 300,40", "down", "move 300,0", "up", "wait 100"]],
  ["swiped from the right to the left", { rtl: true, expanded: true }, ["show one", "wait 200", "move 200,440", "down", "move 260,440", "wait 100", "up", "move 200,440", "down", "move 90,440", "wait 100", "window away"]],
  ["swiped to the start", { align: "start", expanded: true }, ["show one,two", "wait 200", "move 312,440", "down", "move 0,440", "wait 100", "up", "wait 400"]],
  ["the keyboard goes there and back", {}, ["press after", "show undo,two", "wait 200", "key F6", "key Tab", "key Shift+Tab", "key F6", "key F6", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab"]],
  ["focus goes on when one closes", {}, ["press before", "show one,two,three", "wait 200", "key F6", "key Escape", "wait 400", "key Tab", "key Enter", "wait 400", "key Escape", "wait 400", "key F6"]],
  ["focus had nowhere to go back to", {}, ["show one,firm", "wait 200", "key F6", "key Escape", "key Tab", "key Tab", "key Escape", "wait 400", "key F6"]],
  ["reached with Tab", {}, ["show one,two", "wait 200", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Enter", "key Shift+Tab"]],
  ["a press leaves the stack closed", {}, ["show one,two", "wait 200", "press before", "press 340,440", "move 40,400", "key Shift+Tab", "press two-close", "wait 400"]],
  ["its action", {}, ["show undo", "wait 200", "press undo-action", "wait 400", "show copy", "wait 200", "press copy-action", "press copy-close", "wait 400"]],
  ["an action that takes a while", {}, ["show slow", "wait 200", "press slow-action", "move 40,400", "press slow-action", "move 40,400", "wait 1100", "finish failed", "wait 200", "press slow-action", "finish ok", "wait 400"]],
  ["one the app keeps", {}, ["keep quick", "show quick", "wait 1000", "press quick-close", "keep none", "move 40,400", "wait 400", "wait 800"]],
  ["changed while it shows", { duration: 1000 }, ["show busy", "wait 1200", "update busy,saved", "wait 200", "update busy,title", "again busy", "wait 200", "show busy", "update busy,short", "wait 200", "update busy,short", "wait 250", "update busy,saved", "wait 600", "wait 550", "wait 400", "update busy,title"]],
  ["read out", {}, ["show one", "show two", "show broken", "wait 200", "wait 200", "show one", "wait 200"]],
  ["a bar runs out with its time", { duration: 4000, bar: true }, ["show one", "wait 1500", "move one", "wait 1000", "move 40,400", "wait 1000"]],
]

export default { cases, style }
