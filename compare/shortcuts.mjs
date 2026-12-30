const cases = [
  ["keys run what they stand for", { list: ["find:mod+k /", "help:?", "undo:mod+z", "redo:mod+shift+z mod+y", "archive:e:inbox"] }, ["key Control+k", "key /", "key ?", "key k", "key Control+Shift+z", "key Control+y", "key e", "scope on", "key e", "scope off", "key e"]],
  ["a text field keeps what is typed into it", { list: ["find:/ mod+k", "next:j", "inbox:g then i"] }, ["press field", "key j", "key g", "key i", "key Control+k"]],
  ["one key after another", { list: ["inbox:g then i", "sent:g then s mod+s", "last:i"] }, ["key g", "key i", "key i", "key g", "key x", "key i", "key g", "wait 1100", "key s", "key Control+s"]],
  ["a key that also starts a sequence waits", { list: ["top:g", "inbox:g then i", "all:g then i then a", "new:n"] }, ["key g", "wait 1100", "key g", "key i", "key a", "key g", "key i", "wait 1100", "key g", "key n", "key g", "key g", "key i", "key x"]],
  ["a popup pauses the shortcuts behind it", { list: ["find:mod+k", "next:j"], popup: ["send:mod+enter", "inside:j"] }, ["key Control+k", "key j", "key Control+Enter"]],
]

const style = `
  [data-part=field] { position: absolute; left: 0; top: 0; width: 200px; height: 30px; }
`

export default { cases, style }
