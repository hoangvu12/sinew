const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=before] { left: 20px; }
  [data-part=button] { left: 100px; }
  [data-part=after] { left: 180px; }
`

const cases = [
  ["the mouse, enter and space press it", {}, ["press button", "key Enter", "key Space", "key Tab"]],
  ["disabled", { disabled: true }, ["key Tab", "key Tab", "press button"]],
  ["tab stops at it although it is disabled", { disabled: true, focusable: true }, ["key Tab", "key Tab", "key Enter", "press button", "key Tab"]],
  ["an action that takes a while", { slow: true }, ["press button", "press button", "key Enter", "wait 1100", "finish", "press button", "finish", "wait 1100"]],
  ["an action that fails", { slow: true }, ["press button", "wait 600", "fail offline", "press button", "wait 600", "finish"]],
  ["it says something else while it waits", { slow: true, says: "Sending" }, ["press button", "wait 1100"]],
]

export default { cases, style }
