const cases = [
  ["the wheel picks what passes", { animated: true }, ["move 60,150", "wheel 100 100", "wait 900", "wheel -10", "wait 900", "wheel -2000", "wait 1200"]],
  ["presses and keys", { animated: true }, ["press h10", "wait 900", "key ArrowDown", "wait 900", "key End", "wait 1300", "key PageUp", "wait 900", "key PageDown", "key PageDown", "wait 900", "key Home", "wait 1300", "key PageUp", "wait 900", "key PageDown", "wait 900"]],
  ["a drag", { animated: true }, ["press h9", "wait 500", "down", "move 60,148", "move 60,110", "wait 200", "up", "wait 900", "press h10", "wait 900", "down", "move 60,214", "wait 200", "up", "wait 900"]],
  ["a flick", { animated: true }, ["flick", "wait 2500"]],
  ["disabled options", { animated: true, disabledItems: ["h10", "h11", "h12"] }, ["move 60,150", "wheel 40", "wait 900", "wheel 60", "wait 900", "key Tab", "key Tab", "key PageUp", "wait 900", "down", "move 60,90", "wait 200", "up", "wait 900"]],
  ["from code", { animated: true, value: "h0" }, ["move 60,100", "down", "move 60,70", "wait 200", "up", "wait 900", "set h20", "wait 1300", "press h19", "wait 900", "set h3", "wait 1300"]],
  ["what is refused", { animated: true, refuses: true }, ["press h10", "wait 900", "move 60,150", "wheel 30", "wait 900"]],
]

const style = `
  [data-part=before] { display: block; width: 200px; height: 30px; padding: 0; border: 0; }
  [role=listbox] { position: relative; width: 200px; height: 150px; padding: 60px 0; margin-top: 45px; overflow: auto; scrollbar-width: none; }
  [role=option] { height: 30px; }
`

export default { cases, style }
