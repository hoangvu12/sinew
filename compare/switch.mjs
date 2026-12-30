import checkbox from "./checkbox.mjs"

const cases = [
  ["a press and space change it, enter doesn't", {}, ["press control", "key Space", "key Enter", "key Tab"]],
  ["one that can only be read", { readOnly: true }, ["key Tab", "key Tab", "key Space", "press control"]],
  ["a disabled one", { checked: true, disabled: true }, ["key Tab", "key Tab", "press control"]],
]

export default { cases, style: checkbox.style }
