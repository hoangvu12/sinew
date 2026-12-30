const cases = [
  ["keys run what they stand for", { list: ["find:mod+k /", "help:?", "undo:mod+z", "redo:mod+shift+z mod+y", "archive:e:inbox"] }, ["key Control+k", "key /", "key ?", "key k", "key Control+Shift+z", "key Control+y", "key e", "scope on", "key e", "scope off", "key e"]],
  ["one key after another", { list: ["inbox:g then i", "sent:g then s mod+s", "last:i", "back:b then n"] }, ["key g", "key i", "key i", "key b", "key i", "key g", "key x", "key i", "key g", "wait 1100", "key s", "key Control+s"]],
  ["a key that also starts a sequence waits", { list: ["top:g", "inbox:g then i", "all:g then i then a", "new:n"] }, ["key g", "wait 1100", "key g", "key i", "key a", "key g", "key i", "wait 1100", "key g", "key n", "key g", "key g", "key i", "key x"]],
]

export default { cases }
