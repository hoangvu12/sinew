const style = `
  button { position: absolute; padding: 0; border: 0; }
  [data-part=before] { left: 0; top: 0; width: 20px; height: 20px; }
  [data-part=after] { right: 0; bottom: 0; width: 20px; height: 20px; }
  [data-part=group] { position: absolute; left: 40px; top: 100px; width: 200px; height: 32px; }
  [data-part=scrub] { position: absolute; left: 0; top: 0; width: 32px; height: 32px; }
  [data-part=field] { position: absolute; left: 32px; top: 0; width: 104px; height: 32px; padding: 0; border: 0; }
  [data-part=down] { left: 136px; top: 0; width: 32px; height: 32px; }
  [data-part=up] { left: 168px; top: 0; width: 32px; height: 32px; }
`

export default {
  style,
  cases: [
    ["typing in a price", { value: 1234.5, format: "dollars", min: 0 }, ["press 170,116", "key Backspace", "type a", "type -", "type 75", "key Enter", "press before"]],
    ["typing past the bounds and off the steps", { value: 10, min: 0, max: 20, step: 5 }, ["key Tab", "key Tab", "type 99", "key Enter", "key Backspace", "key Backspace", "type 7", "key Tab", "key Shift+Tab", "key Delete", "press before", "press 170,116", "type 99", "key ArrowDown"]],
    ["a press before the first digit", { value: 1234567 }, ["press 73,116", "type 9"]],
    ["selecting a price with the mouse", { value: 1234.5, format: "dollars" }, ["sweep 73,116 170,116", "press before", "double 100,116", "type 9"]],
    ["keys", { value: 5, min: 0, max: 20 }, ["key Tab", "key Tab", "key ArrowUp", "key Alt+ArrowUp", "key Shift+ArrowUp", "hold ArrowDown", "hold ArrowDown", "release ArrowDown", "key PageDown", "key End", "key ArrowUp", "key Home", "key ArrowLeft", "type 1", "key ArrowUp"]],
    ["home and end move the caret without bounds", { value: 25 }, ["press 170,116", "key Home", "type -", "key End", "type 0", "key Enter", "key Backspace", "type 0", "key Enter"]],
    ["a held button", { value: 5, max: 9 }, ["press 170,116", "move up", "down", "wait 700", "up", "press down", "activate down"]],
    ["a held button that the mouse leaves", { value: 1234 }, ["move down", "down", "move after", "wait 700", "up"]],
    ["the wheel", { value: 5, wheel: true }, ["move field", "wheel -100", "press 170,116", "wheel -100 -100 100", "type 0", "wheel 100"]],
    ["a drag beside it", { value: 0.5, format: "percent", step: 0.01, max: 0.6 }, ["press 170,116", "move scrub", "down", "move 70,116", "move 200,116", "move 100,116", "up", "press scrub", "type 9"]],
    ["a drag upward", { points: 10, vertical: true }, ["move scrub", "down", "move 50,81", "up"]],
    ["read-only", { value: 5, readOnly: true, min: 0 }, ["press field", "key ArrowUp", "activate up", "press scrub"]],
    ["disabled", { value: 1500, disabled: true }, ["press field", "activate up", "press scrub"]],
    ["a refused value", { value: 55, refuse: "56" }, ["press 170,116", "key ArrowUp", "key Backspace", "key Enter", "type 6", "key Enter"]],
  ],
}
