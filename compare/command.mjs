const cases = [
  ["the best match runs", {}, ["key Tab", "key Tab", "key Tab", "type gp", "key ArrowDown", "key Enter", "key Escape", "type set", "key Enter", "type x", "key Enter", "key Escape", "type tree", "key Tab", "key Shift+Tab", "type s"]],
  ["arrows and the pointer", { loads: true }, ["press input", "move item:set", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key PageDown", "key PageUp", "key ArrowUp", "key Home", "move item:stash", "move item:settings", "press item:stash", "press item:pull", "move item:pull", "down", "move item:set", "up", "activate item:set"]],
  ["best matches first, group by group", { items: "groups", recent: ["zoom", "theme"] }, ["press input", "type o", "type p", "key Backspace", "key Backspace", "key ArrowDown", "key Enter"]],
  ["pages", { items: "groups" }, ["press input", "type them", "key Enter", "type mo", "key Enter", "key Backspace", "wait 600", "key Escape", "key Escape", "key ArrowDown", "key Enter", "key Escape", "key Escape", "key Backspace"]],
  ["a page at first", { items: "groups", start: ["theme"] }, ["press input", "key ArrowDown", "press item:more", "key Backspace", "type m", "key Backspace", "key Backspace"]],
  ["a page the app refuses", { items: "groups", refuse: "theme" }, ["press input", "type them", "key Enter"]],
  ["commands that take time", { slow: ["push", "set"] }, ["press input", "key Enter", "key Enter", "wait 600", "finish push", "press item:push", "wait 600", "key ArrowDown", "key Enter", "press item:set", "press item:push", "wait 600", "finish push", "fail set", "press item:set", "finish set", "wait 1100"]],
  ["nothing highlighted", { auto: "off" }, ["press input", "key Enter", "type gi", "key Enter", "key ArrowDown", "type t", "type z", "key Backspace"]],
  ["the next page", { items: "rows", loads: true, loop: false }, ["press input", "key PageDown", "key PageDown", "key PageDown", "status error", "key Shift+ArrowLeft", "key ArrowDown", "status idle", "move 80,150", "down", "move 80,110", "move 80,75", "up", "move 80,250", "wheel -3000", "wheel 3000", "type r", "wheel 3000", "status idle", "type o", "key Backspace", "key ArrowDown", "wheel 3000", "status idle", "type o", "wheel 3000", "status idle", "type w1", "status error", "key ArrowLeft", "status idle", "key End", "key Backspace", "wheel 3000", "status idle", "type 0", "type 9"]],
  ["what is said", {}, ["press input", "type gi", "wait 600", "type x", "wait 600", "status loading", "type y", "wait 600", "wait 600", "status idle", "wait 600", "key Escape", "wait 600"]],
  ["a shortcut of a command", {}, ["key Control+p", "press field", "key Control+p", "press input", "type st", "key Control+p", "key Control+s", "key Control+Enter", "key Alt+Enter"]],
  ["in a dialog", { inDialog: true }, ["press before", "key Control+p", "key Control+k", "type pu", "key ArrowDown", "key Control+p", "key Control+k", "key Escape", "key Escape", "key Control+k", "key Control+k", "press trigger", "key Tab", "key Enter"]],
  ["opened while typing", { inDialog: true, items: "rows" }, ["press field", "type a", "key Control+k", "key ArrowUp", "type 1", "key Escape", "key Escape", "type b", "key Control+k", "key ArrowUp", "key Escape", "key Control+k"]],
  ["opened while an empty dropdown is open", { inDialog: true, soldOut: true }, ["press food", "key Control+k"]],
  ["opened while a dropdown is open", { inDialog: true }, ["press food", "key ArrowDown", "key Control+k", "type set", "key ArrowDown"]],
  ["the keys of a Mac", { platform: "apple" }, ["press input", "key Control+n", "key Control+n", "key Control+p", "key Meta+ArrowDown", "key Meta+ArrowUp", "key Control+s", "key Meta+p"]],
]

const style = `
  button, input { padding: 0; border: 0; outline: 0; }
  [data-part=before] { position: absolute; left: 0; top: 0; width: 20px; height: 20px; }
  [data-part=field] { position: absolute; left: 40px; top: 0; width: 100px; height: 20px; }
  [data-part=food] { position: absolute; left: 160px; top: 0; width: 60px; height: 20px; }
  [data-part=trigger] { position: absolute; left: 240px; top: 0; width: 60px; height: 20px; }
  [data-part=after] { position: absolute; left: 600px; top: 440px; width: 20px; height: 20px; }
  [data-part=foods] { margin: 0; padding: 0; border: 0; width: 60px; }
  [data-part=palette] { position: fixed; inset: auto; left: 40px; top: 60px; width: 240px; margin: 0; padding: 0; border: 0; transform: none; translate: none; }
  [data-part=input] { display: block; width: 100%; height: 32px; }
  [data-part=rows] { max-height: 200px; padding: 4px; overflow-y: auto; scroll-padding-block: 4px; }
  [data-part^=heading] { height: 24px; }
  [role=option] { height: 28px; overflow: hidden; }
`

export default { cases, style }
