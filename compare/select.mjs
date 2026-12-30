const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry" },
  { value: "grape", label: "Grape", disabled: true },
  { value: "lemon", label: "Lemon" },
  { value: "mango", label: "Mango" },
  { value: "orange", label: "Orange" },
]

const defaults = {
  values: [], multiple: false, readOnly: false, disabled: false, loop: true,
  side: "bottom", align: "start", trigger: [40, 100, 160, 32], refuse: "",
}

const written = [
  ["opens on a press and closes on the next", {}, ["press trigger", "press trigger"]],
  ["opens with each key", {}, ["key Tab", "key Enter", "key Escape", "key Space", "key Escape", "key ArrowDown", "key Escape", "key ArrowUp", "key Escape", "key Home", "key Escape", "key End"]],
  ["arrows skip disabled items and wrap", {}, ["key Tab", "key Enter", "key ArrowUp", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key PageUp", "key PageDown", "key Home", "key End"]],
  ["arrows stop at the ends without loop", { loop: false }, ["key Tab", "key Enter", "key ArrowUp", "key End", "key ArrowDown"]],
  ["enter and space choose", {}, ["key Tab", "key Enter", "key ArrowDown", "key Enter", "key Enter", "key ArrowDown", "key Space", "key Enter"]],
  ["typing in the open list", {}, ["key Tab", "key Enter", "type b", "type b", "type b", "wait 600", "type b", "type l", "wait 600", "type g", "type o", "type r"]],
  ["typing on the closed trigger", {}, ["key Tab", "type b", "type b", "wait 600", "type g", "type m", "wait 600", "type c", "key Enter"]],
  ["a press outside", {}, ["press trigger", "press 5,5"]],
  ["hovering", {}, ["press trigger", "move item:cherry", "move item:grape", "move item:mango", "key ArrowDown", "press item:lemon", "press trigger"]],
  ["a disabled item does nothing", {}, ["press trigger", "press item:grape", "key ArrowDown"]],
  ["drag to an item and release", {}, ["move trigger", "down", "move item:lemon", "up", "press trigger"]],
  ["drag over a disabled item and release", {}, ["move trigger", "down", "move item:grape", "up"]],
  ["drag away and release", {}, ["move trigger", "down", "move 5,5", "up"]],
  ["a refused value", { values: ["apple"], refuse: "banana" }, ["key Tab", "key Enter", "key ArrowDown", "key Enter"]],
  ["read only", { values: ["apple"], readOnly: true }, ["key Tab", "type b", "key Enter", "key ArrowDown", "key Enter", "press item:cherry"]],
  ["disabled", { disabled: true }, ["press trigger", "key Tab"]],
  ["a disabled value opens on the first enabled item", { values: ["grape"] }, ["key Tab", "key Enter", "key Escape"]],
  ["several values", { multiple: true }, ["key Tab", "key Enter", "key Enter", "key ArrowDown", "key Space", "press item:apple", "press item:mango", "key Escape", "type c", "key Enter"]],
  ["flips above when there is no room below", { trigger: [40, 400, 160, 32] }, ["press trigger", "key Escape"]],
  ["shifts left at the right edge", { trigger: [560, 100, 60, 32] }, ["press trigger"]],
  ["opens above", { side: "top", trigger: [40, 300, 160, 32] }, ["press trigger"]],
  ["opens to the right, centered", { side: "right", align: "center", trigger: [40, 200, 160, 32] }, ["press trigger"]],
  ["opens to the left, at the end", { side: "left", align: "end", trigger: [400, 300, 60, 32] }, ["press trigger"]],
  ["lines up with the end", { align: "end", trigger: [300, 100, 40, 32] }, ["press trigger"]],
  ["centers", { align: "center", trigger: [300, 100, 40, 32] }, ["press trigger"]],
]

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const moves = [
  "key ArrowDown", "key ArrowDown", "key ArrowUp", "key ArrowUp", "key Home", "key End", "key PageDown", "key PageUp",
  "key Enter", "key Enter", "key Space", "key Escape", "type b", "type b", "type l", "type c", "type g", "type o", "type m",
  "wait 600", "press trigger", "press trigger", "press 5,5", "move item:cherry", "move item:grape", "move item:orange",
  "press item:apple", "press item:mango", "press item:grape", "drag item:lemon", "drag item:banana",
]

const walks = Array.from({ length: 60 }, (_, seed) => {
  const next = random(seed + 1)
  const options = { multiple: next() < 0.3, loop: next() < 0.7, values: next() < 0.5 ? ["cherry"] : [], readOnly: next() < 0.1 }
  const steps = ["key Tab"]
  while (steps.length < 25) {
    const move = moves[Math.floor(next() * moves.length)]
    if (move.startsWith("drag ")) steps.push("move trigger", "down", `move ${move.slice(5)}`, "up")
    else steps.push(move)
  }
  return [`walk ${seed + 1}`, options, steps]
})

export default {
  name: "select",
  cases: [...written, ...walks].map(([name, options, steps]) => ({ name, options: { ...defaults, ...options }, steps, items: fruits })),
}
