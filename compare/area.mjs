const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=surface] { position: absolute; left: 40px; top: 40px; width: 200px; height: 100px; }
  [data-part=thumb] { width: 20px; height: 20px; transform: translate(-50%, -50%); }
  [data-part=thumb]:dir(rtl) { transform: translate(50%, -50%); }
`

const cases = [
  ["a press jumps there and a drag goes on, up to the edges", { value: [0.5, 0.5] }, ["move 100,60", "down", "up", "move 60,120", "down", "move 200,100", "move 400,8", "up"]],
  ["keys move it along each side", { value: [0, 0], x: [-50, 50, 5, "Pan"], y: [0, 20, 1, "Gain"] }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowUp", "key Shift+ArrowUp", "key ArrowDown", "key ArrowLeft", "key PageUp", "key PageDown", "key Home", "key Home", "key End", "key Control+ArrowLeft", "key Tab"]],
  ["dragging the thumb itself", { value: [0.5, 0.5] }, ["move thumb", "down", "move 100,50", "up"]],
  ["from the right", { value: [0.5, 0.5], rtl: true }, ["press 80,60", "key ArrowRight"]],
  ["set from code, and disabled", { value: [0.2, 0.2] }, ["set 0.504,2", "set 0.5,1", "lock on", "press 60,60", "press before", "key Tab"]],
  ["disabled in the middle of a drag", { value: [0.2, 0.2], animated: true }, ["move 100,60", "down", "lock on", "move 120,60", "up", "press before", "lock off", "move 140,60", "wait 100"]],
]

export default { cases, style }
