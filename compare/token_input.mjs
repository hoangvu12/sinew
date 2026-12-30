const style = `
  [data-part=field] { position: absolute; left: 40px; top: 100px; width: 400px; height: 32px; line-height: 32px; outline: none; }
  button { position: absolute; right: 0; bottom: 0; width: 20px; height: 20px; padding: 0; border: 0; }
`
const ada = "[@Ada Lovelace](mention:ada)"

export default {
  style,
  cases: [
    ["the arrows", { value: `a${ada}b c` }, ["press 41,116", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowLeft", "key Control+ArrowRight", "key Control+ArrowRight", "key Home", "key Shift+ArrowRight", "key ArrowRight"]],
    ["deleting", { value: `x ${ada} [@Bo](file:b)` }, ["press 41,116", "key End", "key Backspace", "key Control+Backspace", "key Backspace", "key Home", "key Delete", "key Control+z", "key Control+z", "key Control+z", "key Control+Shift+Z"]],
    ["deleting a word before a token", { value: `${ada} so[@Bo](file:b)[@Cy](file:c)` }, ["press 60,116", "key ArrowRight", "key Control+Delete", "key Control+Delete"]],
    ["selecting before deleting", { value: `x ${ada}`, tokenDeletion: "select" }, ["press 41,116", "key End", "key Backspace", "key ArrowRight", "key Backspace", "key Backspace"]],
    ["back to its text", { value: `x ${ada}`, tokenDeletion: "revert", trigger: "@" }, ["press 41,116", "key End", "key Backspace", "key Backspace"]],
    ["undoing words", {}, ["press 41,116", "type one two", "key Backspace", "key Backspace", "key Control+z", "key Control+z", "key Control+z", "key Control+z", "key Control+y", "type a", "key Home", "type b", "key Control+z", "key End", "key Backspace", "key ArrowLeft", "key Backspace", "key Control+z"]],
    ["pasting", { value: "a" }, ["press 41,116", "key End", `paste ${ada} \\[@x](a:b) [@no](a b:c) [@d\\]](e:f\\)) \\\\[@g](h:i) [@k](l:(m)`, "key Control+z"]],
    ["cutting", { value: `a${ada}b` }, ["press 41,116", "key Control+a", "cut"]],
    ["from code", { value: "see  now" }, ["press 41,116", "key Home", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowRight", `insert ${ada}`, `insert ${ada}`, "undo", "remove", "undo", "set a newer one", "set a newer one", "key Home", `insert ${ada}`]],
    ["a token that loads", {}, ["press 41,116", "type a ", "attach pic", "type b", "load picture.png", "key Control+z", "key Control+z", "key Control+y"]],
    ["disabled", { value: `x ${ada}`, disabled: true }, ["press 41,116", "type y"]],
    ["a refused change", { value: `x ${ada}`, refuse: "x " }, ["press 41,116", "remove", "type y"]],
  ],
}
