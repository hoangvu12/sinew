const style = `
  form { display: contents; }
  [data-part] { position: absolute; padding: 0; border: 0; margin: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=label] { left: 20px; }
  [data-part=control] { left: 100px; }
  [data-part=error] { left: 260px; }
`

const cases = [
  ["a problem shows once the form is sent, and hides when it is solved or the form starts over", {}, ["problem Too short", "submit", "problem Too long", "problem ", "problem Too short", "reset", "problem Too long"]],
  ["the app shows the problem at once", { invalid: "true" }, ["problem Taken", "problem ", "key Tab"]],
  ["the label gives focus to the control", {}, ["press label"]],
  ["a disabled field", { disabled: true }, ["press label", "key Tab"]],
]

export default { cases, style }
