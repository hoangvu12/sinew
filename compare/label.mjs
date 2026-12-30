import checkbox from "./checkbox.mjs"

const cases = [
  ["a press on it presses the control and gives it focus", {}, ["key Tab", "press label", "press label", "key Tab"]],
  ["a press let go beside it", {}, ["move label", "down", "move before", "up"]],
]

export default { cases, style: `${checkbox.style} [data-part=label] { display: block; left: 260px; }` }
