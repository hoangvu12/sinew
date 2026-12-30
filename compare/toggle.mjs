import button from "./button.mjs"

const cases = [
  ["the mouse, enter and space press it and let it go", {}, ["press button", "key Enter", "key Space"]],
  ["a partly pressed one becomes pressed", { pressed: "mixed" }, ["key Tab", "press button", "press button"]],
  ["a disabled one", { disabled: true }, ["key Tab", "key Tab", "press button"]],
  ["tab stops at it although it is disabled", { disabled: true, focusable: true }, ["key Tab", "key Tab", "key Enter", "press button"]],
]

export default { cases, style: button.style }
