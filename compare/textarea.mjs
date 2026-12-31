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
    ["undoing", {}, ["press field", "type one two", "key Backspace", "type x", "key Enter", "type y", "key Control+z", "key Control+y", "key Control+z", "key Control+y", "key ArrowLeft", "type a", "key ArrowLeft", "type b", "key Control+z", "key Control+z", "key Control+Shift+Home", "type z", "key Control+z"]],
    ["paging", { value: lines(30) }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowRight", "key PageDown", "key PageDown", "key Shift+PageUp", "key ArrowRight", "key Control+End", "key PageUp", "key PageDown", "key PageDown", "key PageUp", "key ArrowUp", "key ArrowDown", "key ArrowDown", "key Home", "key PageDown", "key Control+Home", "key PageDown", "key PageUp", "key ArrowRight", "key PageUp"]],
    ["wrapped rows", { value: "alpha beta gamma delta epsilon zeta eta theta" }, ["press field", "key End", "key ArrowDown", "key Home", "key Shift+End", "key ArrowDown", "key ArrowUp", "key Control+Shift+End", "key Tab", "key Shift+Tab", "key Shift+Tab"]],
    ["dragging", { value: lines(12) }, ["move 45,108", "down", "move 80,140", "move 80,190", "wait 1500", "up"]],
    ["read-only", { value: "one/two", readOnly: true, clears: true, shortcut: "enter" }, ["press 60,108", "type x", "key Enter", "key Escape", "double 45,108"]],
    ["disabled", { value: "one", disabled: true }, ["press field", "press 260,108", "type x", "key Tab"]],
    ["clearing", { value: "one/two/three/four", clears: true }, ["press field", "press before", "press clear", "type a", "key Escape", "press before", "press 260,108"]],
    ["submitting with Ctrl+Enter", { shortcut: "mod+enter" }, ["press field", "type a", "key Enter", "key Control+Shift+Enter", "key Control+Enter"]],
    ["earlier texts", { recalls: true }, ["press field", "type a draft that is long enough for two", "key ArrowUp", "key ArrowUp", "key ArrowUp", "key ArrowUp", "key ArrowDown", "key Shift+ArrowLeft", "key ArrowDown", "key ArrowDown"]],
    ["composing", { shortcut: "enter", composes: true }, ["press field", "compose ni", "key Enter", "commit ni", "key Enter"]],
  ],
}
