const cases = [
  ["a person uses every control", {}, ["press wifi", "key Space", "press region", "press Asia", "press region", "key Escape", "press Team", "key ArrowLeft", "press name", "key End", "type bo"]],
  ["a drag is one change", {}, ["move thumb", "down", "move 180,72", "move 200,72", "up", "move thumb", "down", "move 100,72", "move 200,72", "up", "press wifi", "press 40,72", "key ArrowRight"]],
  ["every step of a drag", { live: true }, ["move thumb", "down", "move 180,72", "move 200,72", "up"]],
  ["the app changes controls by itself", {}, ["press wifi", "press reset", "press Large"]],
  ["only one part of the window", { within: "sound" }, ["press wifi", "press Team"]],
  ["a secret", { secret: true }, ["press name", "key End", "type b"]],
]

export const style = `
  [data-part=sound] { position: absolute; left: 0; top: 0; width: 300px; height: 90px; }
  [data-part=wifi], [data-part=region], [data-part=name], [data-part=reset], [data-part=volume], [data-part=plan] { position: absolute; left: 20px; height: 24px; padding: 0; border: 0; margin: 0; }
  [data-part=wifi], [data-part=reset] { width: 60px; }
  [data-part=wifi] { top: 20px; }
  [data-part=volume] { top: 60px; width: 200px; padding: 10px 0; }
  [data-part=track] { position: relative; height: 4px; }
  [data-part=thumb] { width: 20px; height: 20px; top: -8px; }
  [data-part=region] { top: 100px; width: 160px; }
  [data-part=plan] { top: 140px; display: flex; }
  [role=radio] { width: 60px; height: 24px; padding: 0; border: 0; }
  [data-part=name] { top: 180px; width: 200px; font: 13px sans-serif; }
  [data-part=reset] { top: 220px; }
  [role=listbox] { margin: 0; padding: 0; border: 0; width: 160px; outline: 0; }
  [role=option] { height: 28px; }
`

export default { cases, style }
