const cases = [
  ["naming a person", {}, ["press input", "type hi @", "type an", "key ArrowDown", "wait 500", "key Enter", "type @an", "key Backspace", "key Tab", "type @z", "key Backspace"]],
  ["going through the list", {}, ["press input", "type @", "wait 500", "key ArrowUp", "key ArrowDown", "key PageDown", "key PageUp", "key ArrowDown", "key ArrowDown", "key Enter", "key Alt+ArrowDown", "key Shift+Enter", "key Control+Enter", "type b", "key Enter"]],
  ["where a trigger counts", {}, ["press input", "type a@", "type  (@", "key Enter", "type /", "type x#n", "type e", "type xt m", "key Space", "key Backspace", "key Space", "type x", "type #@"]],
  ["letters and lengths", {}, ["press input", "type [", "type [", "type pla", "type n:a", "type b", "key Backspace", "key Enter", "type [[p1", "type  @an!", "type  ＠a", "key Enter"]],
  ["put away with Escape", {}, ["press input", "type @a", "key Escape", "type n", "key Control+Space", "key Escape", "key Control+Space", "type x", "key Escape", "key Backspace", "key Home", "type b", "key End", "key Backspace", "key Backspace", "type a", "type  @"]],
  ["the caret leaves", {}, ["press input", "type hi @an", "key ArrowLeft", "key ArrowLeft", "key ArrowLeft", "key ArrowRight", "type a", "key Home", "key End", "type d", "key Shift+ArrowLeft", "key End", "type r", "press 45,116"]],
  ["focus leaves", {}, ["press input", "type @", "press 5,300", "press 240,116", "key End", "type a", "key Shift+Tab", "key Tab", "key End", "type n", "window inactive", "window active"]],
  ["pointing", {}, ["press input", "type @", "wait 500", "move item:ben", "move item:anton", "press item:anton", "type a", "press item:andrew", "type @", "activate item:ana"]],
  ["a command that is sent", {}, ["press input", "type /cl", "key Tab", "key Control+a", "type /cl", "key Enter"]],
  ["arguments one by one", {}, ["press input", "type /mo", "key Enter", "type s", "key Enter", "wait 500", "type low", "key Enter"]],
  ["arguments with a key", {}, ["press input", "type /mo", "key Enter", "type x", "key Enter", "key Backspace", "key Tab", "key Backspace", "key Backspace", "key Backspace", "key Enter", "key Backspace"]],
  ["text as an argument", {}, ["press input", "type /note", "key Enter", "key Enter", "type buy milk", "key ArrowLeft", "key Enter"]],
  ["put away an argument", {}, ["press input", "type /note", "key Enter", "type a", "key Escape", "type b", "key Control+Space"]],
  ["the caret leaves an argument", {}, ["press input", "type /note", "key Enter", "type a", "key ArrowLeft", "key ArrowLeft", "key ArrowRight", "key Enter"]],
  ["arguments nobody needs", {}, ["press input", "type /go", "key Enter", "type cafe", "key Tab", "key Enter", "key Control+a", "type /go", "key Enter", "type ca", "key Enter"]],
  ["one after another", {}, ["press input", "type /as", "key Enter", "type mo", "key Enter", "key Backspace", "key Backspace"]],
  ["nothing found", { empty: true }, ["press input", "type @z", "wait 500", "key Enter", "key Backspace", "type q", "key Escape"]],
  ["results that come later", { loads: true }, ["press input", "type @", "wait 200", "results ana,anna", "type a", "wait 600", "results anna,ana", "key ArrowDown", "type n", "key Backspace", "wait 200", "results ana,andrew", "type z", "wait 200", "results", "key Backspace", "wait 200", "fail", "type  @"]],
  ["nothing highlighted", { autoHighlight: false, loop: false }, ["press input", "type @", "key Enter", "key Tab", "press 240,116", "key Backspace", "type @", "key ArrowUp", "key ArrowDown", "type a", "type n", "key ArrowUp", "key ArrowUp", "type a"]],
  ["a long list", { many: true }, ["press input", "type @", "key ArrowUp", "type p", "key PageDown", "key PageDown", "move 60,200", "wheel -3000", "wheel 200", "press 60,200"]],
  ["groups", { grouped: true }, ["press input", "type @", "key ArrowDown", "key ArrowDown", "type b"]],
  ["your code", {}, ["press input", "type hi", "open", "close", "type a", "choose anton", "choose ana", "open /", "open #", "insert there", "press 5,300", "open @"]],
  ["a list the app refuses", { refuse: true }, ["press input", "type @an", "key Enter", "key Escape"]],
  ["a choice the app does itself", { prevent: "ana" }, ["press input", "type @an", "key Enter", "type d"]],
  ["another key brings it back", { shortcut: "ctrl+j" }, ["press input", "type @a", "key Escape", "key Control+Space", "key Control+j"]],
  ["a choice with text after it", { text: "@an is here" }, ["press 40,116", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key Control+Space", "key Enter"]],
  ["tokens", { tokens: true }, ["press input", "type hi @an", "key Enter", "type @b", "key Enter", "type #n", "key Enter", "key Backspace", "key Backspace", "type @", "key Enter"]],
  ["a token with arguments", { tokens: true }, ["press input", "type /mo", "key Enter", "type op", "key Enter", "key Enter"]],
  ["a token that takes time", { tokens: true, slow: "ana" }, ["press input", "type @an", "key Enter", "wait 1100", "finish Ana Lee", "type @an", "key Enter", "fail"]],
]

const style = `
  html { overflow: hidden; }
  [data-part=before] { position: absolute; left: 0; top: 0; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=after] { position: absolute; left: 600px; top: 440px; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=line] { position: absolute; left: 40px; top: 100px; margin: 0; }
  [data-part=input] { height: 32px; width: 400px; padding: 0; border: 0; outline: 0; font: 20px monospace; line-height: 32px; white-space: pre; }
  [data-part=list] { margin: 0; padding: 0; border: 0; width: 160px; display: flex; flex-direction: column; max-height: var(--available-height); overflow: hidden; outline: 0; }
  [data-part=rows] { padding: 4px; min-height: 0; overflow-y: auto; scroll-padding-block: 4px; }
  [data-part^=heading] { height: 24px; }
  [data-part=empty] { height: 0; overflow: hidden; }
  [data-part=hint] { font: 13px sans-serif; }
  [data-part=status] { position: absolute; left: 0; top: 400px; height: 20px; width: 600px; overflow: hidden; }
  [role=option] { height: 28px; overflow: hidden; }
`

export default { cases, style }
