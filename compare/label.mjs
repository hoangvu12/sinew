import checkbox from "./checkbox.mjs"

const cases = [
  ["a press let go beside it", {}, ["move label", "down", "move before", "up"]],
]

export default { cases, style: `${checkbox.style} [data-part=label] { display: block; left: 260px; }` }
