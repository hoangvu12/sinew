const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=pad] { left: 20px; }
  [data-part=stamp] { left: 100px; }
`

const cases = [
  ["a word is undone at once, and a pause starts another", {}, ["press pad", "type ab", "type c", "wait 700", "type d", "key Control+z", "key Control+z", "key Control+z", "key Control+y", "key Control+y", "key Control+y"]],
  ["another kind of edit starts an entry", {}, ["press pad", "type ab", "key Backspace", "key Backspace", "type c", "key Control+z", "key Control+z", "key Control+z"]],
  ["an edit without a group stands alone", {}, ["press pad", "type a", "press stamp", "press pad", "type b", "key Control+z", "key Control+z", "key Control+z", "key Control+y"]],
  ["moving the caret ends the word", {}, ["press pad", "type a", "key Home", "type b", "key Control+z"]],
  ["typing after an undo starts an entry", {}, ["press pad", "type a", "key Control+z", "type b", "key Control+z", "key Control+y"]],
  ["only the last edits are kept", { limit: 2 }, ["press stamp", "press stamp", "press stamp", "press pad", "key Control+z", "key Control+z", "key Control+z"]],
  ["news changes every state, and starting over forgets them", {}, ["press stamp", "press stamp", "press pad", "rename !", "key Control+z", "key Control+z", "restart new", "key Control+z", "key Control+y"]],
]

export default { cases, style }
