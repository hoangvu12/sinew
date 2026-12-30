const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=parent] { left: 20px; }
  [data-part=apple] { left: 100px; }
  [data-part=banana] { left: 180px; }
  [data-part=cherry] { left: 260px; }
`

const cases = [
  ["values keep the order of the items, and the parent follows them", {}, ["press cherry", "press apple", "press banana", "press parent"]],
  ["the parent leaves a disabled one as it is", { values: ["apple"], disable: "banana" }, ["press parent", "press parent", "press banana"]],
  ["the parent leaves a disabled one checked", { values: ["banana"], disable: "banana" }, ["press parent", "press parent"]],
  ["a group that can only be read", { values: ["apple"], readOnly: true }, ["press parent", "press apple"]],
  ["a disabled group", { values: ["apple"], disabled: true }, ["press parent", "press apple"]],
]

export default { cases, style }
