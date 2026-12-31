const cases = [
  ["typing suggests and Enter fills in", {}, ["key Tab", "key Tab", "type blue", "key ArrowDown", "key Enter", "key Backspace", "key Escape", "key Enter", "type q", "key Enter", "key Enter"]],
  ["arrows open the list and go through it", {}, ["press input", "key ArrowDown", "key ArrowDown", "key PageDown", "key ArrowDown", "key PageUp", "key Escape", "key ArrowUp", "key Alt+ArrowUp", "key Alt+ArrowDown", "key Alt+ArrowDown", "key ArrowUp", "key Tab"]],
  ["opened with text in the field", { text: "Blue" }, ["press 190,116", "key ArrowDown", "key ArrowDown", "key Escape", "type b", "key ArrowUp", "key Escape", "key ArrowDown"]],
  ["completing the text", { inlineComplete: true }, ["press input", "type b", "type l", "key Backspace", "type u", "key ArrowRight", "type b", "key Escape", "type e", "key End", "key Enter", "key Control+a", "type p", "key ArrowUp", "key ArrowDown", "key ArrowLeft", "key ArrowRight", "key Control+a", "type bi", "key Control+a", "type lue", "key Home", "type b", "key Control+a", "type apple", "key ArrowLeft", "key ArrowRight"]],
  ["arrows fill in the text", { inlineComplete: true }, ["press input", "type bl", "key ArrowDown", "key ArrowDown", "key Escape", "type p", "key ArrowDown", "key Backspace", "key Control+a", "type a", "key Control+z", "key ArrowDown", "key Shift+ArrowRight", "key ArrowLeft", "type i", "press 5,300"]],
  ["a completion that is chosen", { inlineComplete: true, autoHighlight: false }, ["press input", "type BLA", "key Tab", "key Shift+Tab", "type bl", "key Enter", "key Backspace"]],
  ["a search that runs", { autoHighlight: false, submitOnSelect: true }, ["press input", "type b", "key ArrowDown", "key ArrowDown", "type l", "type a", "key Backspace", "key Enter", "key ArrowDown", "key ArrowDown", "key Enter", "wait 600", "key Backspace", "press item:blueberry", "key Enter"]],
  ["open on focus, with recent ones", { openOnFocus: true, recent: ["blue", "leek"] }, ["key Tab", "key Tab", "key Escape", "press input", "type b", "key Control+a", "key Backspace", "press item:leek", "press 190,116", "press trigger", "press 5,300", "press trigger", "press 5,300", "press 190,116"]],
  ["the buttons", { text: "Blue" }, ["press trigger", "press trigger", "press clear", "press trigger", "type b", "press clear"]],
  ["pointing", {}, ["press input", "type b", "move item:blueberry", "move item:bilberry", "press item:bilberry", "press item:blackberry", "activate trigger", "activate item:blackberry"]],
  ["a refused text", { text: "Bl", refuse: "blac", inlineComplete: true }, ["press trigger", "press 190,116", "type a", "key Control+a", "type b", "type l", "key Escape", "type a", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key Escape"]],
  ["read only", { text: "Blue", readOnly: true, openOnFocus: true }, ["key Tab", "key Tab", "type b", "key ArrowDown", "press trigger", "press 190,116"]],
  ["disabled", { text: "Blue", disabled: true }, ["key Tab", "key Tab"]],
  ["groups", { items: "groups", filter: "startsWith" }, ["press input", "type b", "key ArrowDown", "key ArrowDown"]],
  ["results that come later", { filter: "none" }, ["press input", "type p", "status loading", "wait 600", "wait 600", "results plum,p", "status idle", "wait 600", "key ArrowDown", "results fig", "type x", "results", "key Control+a", "key Backspace", "wait 600"]],
  ["the next page", { items: "towns", loads: true, loop: false }, ["press input", "key ArrowUp", "key ArrowDown", "status idle", "type t", "move 80,250", "wheel 3000", "status idle", "type o", "key Backspace", "wheel 3000", "status error", "key Control+a", "status idle", "type to", "type wn1", "status error", "move item:town19", "status error", "wait 600", "status idle", "key Control+a", "type t", "move 80,250", "wheel 3000"]],
  ["your code changes it", { inlineComplete: true }, ["set Blue", "press 190,116", "key ArrowDown", "type b", "set Apple", "key ArrowDown", "set App", "key ArrowDown", "set Pine", "key Control+a", "type b", "set an", "set "]],
]

const style = `
  [data-part=before] { position: absolute; left: 0; top: 0; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=after] { position: absolute; left: 600px; top: 440px; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=line] { position: absolute; left: 40px; top: 100px; display: flex; gap: 10px; }
  [data-part=input] { height: 32px; width: 160px; padding: 0; border: 0; outline: 0; }
  [data-part=trigger], [data-part=clear] { width: 32px; height: 32px; padding: 0; border: 0; }
  [data-part=list] { display: flex; flex-direction: column; margin: 0; padding: 0; border: 0; width: var(--anchor-width); max-height: var(--available-height); overflow: hidden; outline: 0; }
  [data-part=rows] { flex: 0 1 auto; min-height: 0; padding: 4px; overflow-y: auto; scroll-padding-block: 4px; outline: 0; }
  [data-part^=heading] { height: 24px; }
  [role=option] { height: 28px; overflow: hidden; }
`

export default { cases, style }
