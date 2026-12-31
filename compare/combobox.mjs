const cases = [
  ["arrows open the list and go through it", { values: ["banana"] }, ["key Tab", "key Tab", "key ArrowDown", "key ArrowDown", "key ArrowUp", "key ArrowUp", "key PageUp", "key PageDown", "key Home", "key End", "key Escape", "key ArrowUp", "key Alt+ArrowUp", "key Alt+ArrowDown", "key ArrowDown", "key Tab"]],
  ["deleting the text", { values: ["apple"] }, ["key Tab", "key Tab", "key Backspace", "key Escape", "press 190,116", "key Control+a", "key Backspace", "press 5,300", "key Escape"]],
  ["pointing", { loads: true }, ["press input", "press input", "move item:banana", "move item:grape", "key ArrowDown", "move item:melon", "press item:grape", "press item:melon", "activate trigger", "activate item:apple"]],
  ["a refused value", { values: ["apple"], refuse: "banana" }, ["press 190,116", "key Control+a", "type ban", "press item:banana", "key ArrowDown", "key Escape"]],
  ["read only", { values: ["apple"], readOnly: true }, ["key Tab", "key Tab", "key ArrowDown", "type b", "press trigger", "press 190,116"]],
  ["disabled", { values: ["apple"], disabled: true }, ["key Tab", "key Tab"]],
  ["disabled, with the field in the popup", { values: ["apple"], disabled: true, inside: true }, ["key Tab", "key Tab"]],
  ["several values as chips", { multiple: true, chips: true }, ["press input", "type b", "key Enter", "type mel", "key Enter", "press item:lemon", "press item:banana", "key Escape", "key Backspace", "wait 600", "type a", "key ArrowLeft", "key ArrowLeft", "key Backspace", "key Backspace"]],
  ["tab from a chip, with the list open", { multiple: true, chips: true, values: ["apple", "banana", "lemon", "melon"] }, ["press input", "key ArrowLeft", "key Tab", "type b", "jump after"]],
  ["keys on chips", { multiple: true, chips: true, values: ["apple", "banana", "lemon", "melon"] }, ["key Tab", "key Tab", "key ArrowLeft", "key ArrowLeft", "key ArrowLeft", "key Delete", "key ArrowRight", "key Backspace", "key Escape", "key ArrowLeft", "key ArrowRight", "key ArrowLeft", "key Backspace", "key Backspace", "press remove:apple"]],
  ["chips from right to left", { multiple: true, chips: true, rtl: true, values: ["apple", "banana"] }, ["press input", "key Escape", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowLeft"]],
  ["presses on chips", { multiple: true, chips: true, values: ["apple", "banana"] }, ["press 102,116", "press chip:apple", "press input", "press remove:apple", "press clear", "wait 600"]],
  ["chips that don't fit", { multiple: true, chips: true, overflow: true, values: ["apple", "banana", "blueberry", "lemon", "melon"] }, ["press input", "press item:apple", "press item:banana", "press item:apple", "key Escape", "key ArrowLeft"]],
  ["the text stays", { multiple: true, keepQuery: true, allowCustomValue: true }, ["press input", "type b", "key Escape", "wait 600", "press 190,116", "key ArrowDown", "key Enter", "key ArrowDown", "key Enter", "key Escape", "key Enter", "wait 600", "press 190,116"]],
  ["a limit", { multiple: true, maxSelected: 2, all: true, values: ["apple", "banana", "blueberry", "lemon"] }, ["press input", "press item:lemon", "press item:blueberry", "press item:banana", "key ArrowDown", "press item:all", "type m", "key ArrowUp", "key Enter", "key Backspace", "move item:lemon", "key ArrowDown", "key Enter", "press item:apple", "press item:apple"]],
  ["select all of what matches", { multiple: true, all: true }, ["press input", "query b", "press item:all", "press item:all"]],
  ["making a new item", { creates: true }, ["press 190,116", "type ban", "key ArrowUp", "type anas", "key Enter", "press 190,116", "key Control+a", "type Banana", "key Home", "type x", "press item:create"]],
  ["making several new items", { creates: true, multiple: true, minLength: 3, maxSelected: 1, waits: true }, ["press input", "type fi", "type g", "move item:create", "key Enter", "done", "type plum", "press item:create", "type s", "done"]],
  ["making a new item takes time", { creates: true, waits: true }, ["press 190,116", "type fig", "key Enter", "key Enter", "wait 1100", "done", "press 190,116", "type kiwi", "key Enter", "key Escape", "wait 600", "press 190,116", "done"]],
  ["any text is a value", { allowCustomValue: true }, ["press 190,116", "key Enter", "type fig", "key Enter", "type s", "press 5,300", "press 190,116", "key Control+a", "type Lemon", "key Enter", "key Backspace", "key Escape"]],
  ["any text is one of several values", { allowCustomValue: true, multiple: true, chips: true, maxSelected: 2 }, ["press input", "type fig", "key Enter", "type fig", "key Enter", "type a", "key Escape", "type nut", "key Enter", "type b", "key Enter"]],
  ["always highlighted", { auto: "always", values: ["banana"] }, ["press 190,116", "key ArrowDown", "key Escape", "key ArrowDown", "press clear", "key Escape", "press 190,116", "type l"]],
  ["the selected one highlighted", { auto: "selected", values: ["banana"] }, ["key Tab", "key Tab", "key ArrowDown", "key ArrowUp", "press clear", "press trigger", "press trigger"]],
  ["nothing highlighted", { auto: "off", creates: true }, ["press input", "type b", "key Enter", "key ArrowDown", "key ArrowDown", "type l", "key Backspace", "key Escape", "type fig", "key Enter"]],
  ["recent ones first, then groups", { items: "groups", recent: ["leek", "fig"] }, ["press 190,116", "type b", "key Backspace", "press item:leek", "press 190,116"]],
  ["results that come later", { filter: "none", values: ["apple"], hasStatus: true }, ["press 190,116", "key Control+a", "type p", "status loading", "results plum,p", "status idle", "wait 600", "key ArrowDown", "results fig,plum!", "key Enter", "results fig", "results kiwi"]],
  ["what is said", {}, ["press input", "type b", "wait 600", "type a", "wait 600", "type x", "wait 600", "status loading", "type y", "wait 600", "wait 600", "status idle", "wait 600", "key Control+a", "key Backspace", "wait 600", "key Escape", "wait 600"]],
  ["the next page", { items: "towns", loads: true, loop: false, auto: "off" }, ["press input", "key ArrowUp", "key ArrowDown", "status idle", "type 1", "status idle", "type 2", "key ArrowDown", "status error", "wait 600", "key ArrowLeft", "key ArrowDown", "status idle", "key ArrowRight", "key Backspace", "key PageDown", "key PageDown", "status idle", "move 80,250", "wheel -3000", "key Control+a", "key Backspace", "move 80,250", "wheel 300", "wheel 3000", "status idle", "wheel -3000", "type 1", "key Backspace", "move 80,250", "wheel 3000"]],
  ["the field is in the popup", { inside: true, values: ["banana"] }, ["key Tab", "key Tab", "key Enter", "type l", "key Enter", "press trigger", "type m", "key Escape", "press trigger", "query l", "key Escape", "key ArrowDown", "key ArrowDown", "press 5,300", "press trigger", "key Tab"]],
  ["another window comes to the front", {}, ["press input", "type b", "window inactive", "window active", "type c"]],
  ["your code changes it", { values: ["apple"] }, ["set banana", "press 190,116", "key ArrowDown", "set lemon", "type s", "set apple", "key Escape", "set ", "type b", "press clear", "set melon"]],
  ["the closing list keeps its rows", { animated: true }, ["press input", "type b", "wait 600", "key Enter", "wait 100", "wait 700"]],
  ["labels in one line", { multiple: true, summary: 2 }, ["press input", "press item:apple", "press item:banana", "press item:lemon", "press item:melon"]],
  ["the keys of a Mac", { platform: "apple" }, ["key Tab", "key Tab", "key Meta+ArrowDown", "key Control+p", "key Control+n", "key Meta+ArrowDown", "key Meta+ArrowUp", "key Escape", "key Control+n", "key Control+n"]],
]

const style = `
  [data-part=before] { position: absolute; left: 0; top: 0; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=after] { position: absolute; left: 600px; top: 440px; width: 20px; height: 20px; padding: 0; border: 0; }
  [data-part=line] { position: absolute; left: 40px; top: 100px; display: flex; gap: 10px; }
  [data-part=input] { height: 32px; width: 160px; padding: 0; border: 0; outline: 0; }
  [data-part=chips] { width: 300px; height: 32px; display: flex; gap: 4px; }
  [data-part=chips] [data-part=input] { flex: 1; width: 0; min-width: 40px; }
  [data-part^=chip\\:] { width: 60px; height: 32px; flex: none; display: flex; justify-content: end; outline: 0; }
  [data-part^=chip\\:][hidden] { display: none; }
  [data-part^=remove] { width: 20px; height: 32px; padding: 0; border: 0; }
  [data-part=overflow] { width: 40px; height: 32px; flex: none; overflow: hidden; white-space: nowrap; }
  [data-part=trigger], [data-part=clear] { width: 32px; height: 32px; padding: 0; border: 0; }
  [data-part=summary] { position: absolute; left: 40px; top: 440px; }
  [data-part=list] { display: flex; flex-direction: column; margin: 0; padding: 0; border: 0; width: max(160px, var(--anchor-width)); max-height: var(--available-height); overflow: hidden; outline: 0; }
  .animated { transition: opacity 500ms; }
  .animated[data-closed] { opacity: 0; }
  [data-part=list] > * { flex: none; }
  [data-part=list] > [data-part=input] { height: 30px; width: 100%; }
  [data-part=rows] { flex: 0 1 auto; min-height: 0; padding: 4px; overflow-y: auto; scroll-padding-block: 4px; outline: 0; }
  [data-part^=heading] { height: 24px; }
  [role=option] { height: 28px; overflow: hidden; }
  [data-part=status] { height: 20px; }
  [data-part=empty]:not(:empty) { height: 40px; }
`

export default { cases, style }
