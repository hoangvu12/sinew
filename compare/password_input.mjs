const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { right: 0; bottom: 0; }
  [data-part=group] { position: absolute; left: 40px; top: 100px; width: 200px; height: 32px; }
  [data-part=icon] { position: absolute; left: 0; top: 0; width: 32px; height: 32px; }
  [data-part=field] { position: absolute; left: 32px; top: 0; width: 136px; height: 32px; padding: 0; border: 0; }
  [data-part=toggle] { right: 0; top: 0; width: 32px; height: 32px; }
`

export default {
  style,
  cases: [
    ["typing and showing it", {}, ["press icon", "type héllo", "key Backspace", "key ArrowLeft", "key ArrowLeft", "press toggle", "type x", "press toggle", "type y"]],
    ["sending hides it", {}, ["press icon", "press toggle", "type abc", "key ArrowLeft", "key ArrowLeft", "submit", "type x", "submit"]],
    ["the toggle by keyboard keeps focus", { value: "abc" }, ["press before", "key Tab", "key Tab", "key Space"]],
    ["what is hidden can't be cut", { value: "abc" }, ["key Tab", "key Tab", "key Control+x", "press toggle", "key Control+a", "key Control+x"]],
    ["disabled", { value: "abc", disabled: true }, ["press field", "press icon", "press toggle"]],
    ["a refused look", { value: "abc", refuse: true }, ["press toggle"]],
  ],
}
