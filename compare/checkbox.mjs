const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=before] { left: 20px; }
  [data-part=control] { left: 100px; }
  [data-part=after] { left: 180px; }
`

const cases = [
  ["a press and space change it, enter doesn't", {}, ["press control", "key Space", "key Enter", "key Tab"]],
  ["a partly checked one becomes checked", { checked: "indeterminate" }, ["key Tab", "press control", "press control"]],
  ["one that can only be read", { readOnly: true }, ["key Tab", "key Tab", "key Space", "press control"]],
  ["a disabled one", { checked: "true", disabled: true }, ["key Tab", "key Tab", "press control"]],
]

export default { cases, style }
