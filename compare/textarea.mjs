const style = `
  button { position: absolute; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { right: 0; bottom: 0; }
  [data-part=group] { position: absolute; left: 40px; top: 100px; width: 240px; }
  [data-part=field] { display: block; width: 200px; min-height: 32px; max-height: 80px; padding: 0; border: 0; resize: none; font: 13px/16px monospace; letter-spacing: calc(7px - 1ch); }
  [data-part=clear] { right: 0; top: 0; width: 32px; height: 32px; }
`
const lines = (count) => Array.from({ length: count }, (_, at) => `line ${at}`).join("/")

async function compose(page, text) {
  page.composer ??= await page.context().newCDPSession(page)
  await page.composer.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length })
}

export default {
  style,
  words: {
    compose,
    commit: (page, text) => page.composer.send("Input.insertText", { text }),
  },
  cases: [
    ["growing", {}, ["press field", "type a", "key Enter", "type b", "key Shift+Enter", "type c", "key Enter", "key Enter", "key Enter", "type d", "key Control+Home", "key Shift+End", "key Tab"]],
    ["undoing", {}, ["press field", "type one two", "key Backspace", "type x", "key Enter", "type y", "key Control+z", "key Control+y", "key ArrowLeft", "type a", "type b", "key Control+z", "key Control+z"]],
    ["paging", { value: lines(30) }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowRight", "key PageDown", "key PageDown", "key Shift+PageUp", "key ArrowRight", "key Control+End", "key PageUp", "key Control+Home", "key PageDown", "key PageUp"]],
    ["wrapped rows", { value: "alpha beta gamma delta epsilon zeta eta theta" }, ["press field", "key End", "key ArrowDown", "key Home", "key Shift+End", "key ArrowDown", "key ArrowUp", "key Control+Shift+End"]],
    ["the wheel", { value: lines(12) }, ["move field", "wheel 48", "type x", "wheel 400", "press 60,108", "type x", "key Control+Home", "type y"]],
    ["dragging", { value: lines(12) }, ["move 45,108", "down", "move 80,140", "move 80,400", "wait 1500", "up"]],
    ["read-only", { value: "one/two", readOnly: true, clears: true, shortcut: "enter" }, ["press 60,108", "type x", "key Enter", "key Escape", "double 45,108"]],
    ["disabled", { value: "one", disabled: true }, ["press field", "type x", "key Tab"]],
    ["clearing", { value: "one/two/three/four", clears: true }, ["press field", "press clear", "type a", "key Escape"]],
    ["submitting with Enter", { shortcut: "enter" }, ["press field", "type a", "key Shift+Enter", "key Control+Enter", "key Alt+Enter", "key Enter"]],
    ["submitting with Ctrl+Enter", { shortcut: "mod+enter" }, ["press field", "type a", "key Enter", "key Control+Shift+Enter", "key Control+Enter"]],
    ["composing", { shortcut: "enter", composes: true }, ["press field", "compose ni", "key Enter", "commit ni", "key Enter"]],
  ],
}
