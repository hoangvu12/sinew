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

const letters = "abcdefghijklmnopqrstuvwxyz"
const towns = Array.from({ length: 60 }, (_, at) => ({
  value: `town${at}`, label: `${letters[(at * 7) % 26]}town ${at}`, disabled: at % 13 === 5,
}))
const lists = { fruits, towns, uneven: towns, lopsided: towns }

const defaults = {
  items: "fruits", scrollPadding: 0,
  values: [], multiple: false, readOnly: false, disabled: false, loop: true,
  side: "bottom", align: "start", trigger: [40, 100, 160, 32], refuse: "",
}

const written = [
  ["opens on a press and closes on the next", {}, ["press trigger", "press trigger"]],
  ["opens with each key", {}, ["key Tab", "key Tab", "key Enter", "key Escape", "key Space", "key Escape", "key ArrowDown", "key Escape", "key ArrowUp", "key Escape", "key Home", "key Escape", "key End"]],
  ["arrows skip disabled items and wrap", {}, ["key Tab", "key Tab", "key Enter", "key ArrowUp", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key PageUp", "key PageDown", "key Home", "key End"]],
  ["arrows stop at the ends without loop", { loop: false }, ["key Tab", "key Tab", "key Enter", "key ArrowUp", "key End", "key ArrowDown"]],
  ["enter and space choose", {}, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "key Enter", "key Enter", "key ArrowDown", "key Space", "key Enter"]],
  ["typing in the open list", {}, ["key Tab", "key Tab", "key Enter", "type b", "type b", "type b", "wait 600", "type b", "type l", "wait 600", "type g", "type o", "type r"]],
  ["typing on the closed trigger", {}, ["key Tab", "key Tab", "type b", "type b", "wait 600", "type g", "type m", "wait 600", "type c", "key Enter"]],
  ["a press outside", {}, ["press trigger", "press 5,40"]],
  ["hovering", {}, ["press trigger", "move item:cherry", "move item:grape", "move item:mango", "key ArrowDown", "press item:lemon", "press trigger"]],
  ["a disabled item does nothing", {}, ["press trigger", "press item:grape", "key ArrowDown"]],
  ["drag to an item and release", {}, ["move trigger", "down", "move item:lemon", "up", "press trigger"]],
  ["drag over a disabled item and release", {}, ["move trigger", "down", "move item:grape", "up"]],
  ["drag away and release", {}, ["move trigger", "down", "move 5,40", "up"]],
  ["a refused value", { values: ["apple"], refuse: "banana" }, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "key Enter"]],
  ["read only", { values: ["apple"], readOnly: true }, ["key Tab", "key Tab", "type b", "key Enter", "key ArrowDown", "key Enter", "press item:cherry"]],
  ["a press on a disabled trigger", { disabled: true }, ["press trigger"]],
  ["tab skips a disabled trigger", { disabled: true }, ["key Tab", "key Tab", "key Shift+Tab"]],
  ["a disabled value opens on the first enabled item", { values: ["grape"] }, ["key Tab", "key Tab", "key Enter", "key Escape"]],
  ["several values", { multiple: true }, ["key Tab", "key Tab", "key Enter", "key Enter", "key ArrowDown", "key Space", "press item:apple", "press item:mango", "key Escape", "type c", "key Enter"]],
  ["flips above when there is no room below", { trigger: [40, 400, 160, 32] }, ["press trigger", "key Escape"]],
  ["shifts left at the right edge", { trigger: [560, 100, 60, 32] }, ["press trigger"]],
  ["opens above", { side: "top", trigger: [40, 300, 160, 32] }, ["press trigger"]],
  ["opens to the right, centered", { side: "right", align: "center", trigger: [40, 200, 160, 32] }, ["press trigger"]],
  ["opens to the left, at the end", { side: "left", align: "end", trigger: [400, 300, 60, 32] }, ["press trigger"]],
  ["lines up with the end", { align: "end", trigger: [300, 100, 40, 32] }, ["press trigger"]],
  ["a long list keeps the highlighted item in view", { items: "towns" }, ["key Tab", "key Tab", "key Enter", "key End", "key ArrowUp", "key PageUp", "key PageUp", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key Home", "key ArrowUp", "key ArrowDown", "key PageDown", "type h", "wait 600", "type o"]],
  ["a long list opens at its value", { items: "towns", values: ["town30"] }, ["press trigger", "key Escape", "press trigger", "key ArrowUp"]],
  ["a long list opens at its last item", { items: "towns", values: ["town59"] }, ["press trigger", "key ArrowUp"]],
  ["the wheel scrolls", { items: "towns" }, ["press trigger", "move 80,200", "wheel 100", "move 80,204", "wheel 100", "wheel -60", "key ArrowDown", "wheel 5000", "press 80,300", "press trigger"]],
  ["the wheel moves the highlighted item out of view", { items: "towns" }, ["press trigger", "move 80,200", "wheel 900", "key ArrowDown", "wheel 900", "key ArrowUp", "wheel -900", "key PageUp"]],
  ["drag in a long list", { items: "towns", values: ["town30"] }, ["move trigger", "down", "move 80,200", "move 80,400", "up"]],
  ["a long list flips to the larger side", { items: "towns", trigger: [40, 300, 160, 32] }, ["press trigger", "key End"]],
  ["a long list beside its trigger", { items: "towns", side: "right", align: "center", trigger: [40, 200, 160, 32] }, ["press trigger", "key End"]],
  ["rows of uneven heights", { items: "uneven", values: ["town30"] }, ["key Tab", "key Tab", "key Enter", "key End", "key PageUp", "key PageUp", "key ArrowUp", "key Home", "type h", "wait 600", "type o", "wait 600", "type c", "key PageDown", "move 80,200", "wheel 300", "key ArrowUp"]],
  ["room kept around the highlighted item", { items: "towns", scrollPadding: 10 }, ["key Tab", "key Tab", "key Enter", "key End", "key ArrowUp", "key Home", "key ArrowDown", "type h", "wait 600", "type o", "press 80,140", "press trigger"]],
  ["tall rows first", { items: "lopsided" }, ["key Tab", "key Tab", "key Enter", "key End", "type d", "wait 700", "key ArrowUp", "key End", "type s", "wait 700", "key Home", "type d"]],
  ["the window gets shorter and taller", {}, ["press trigger", "resize 640x300", "key End", "resize 640x480", "key ArrowUp", "resize 640x300", "key ArrowUp", "resize 640x480", "key Home", "resize 640x180", "key ArrowDown", "resize 640x480", "key Enter"]],
  ["the window gets shorter around a long list", { items: "towns", values: ["town30"], trigger: [40, 300, 160, 32] }, ["press trigger", "resize 640x380", "key ArrowDown", "key End", "resize 640x700", "key ArrowUp", "key Home", "press 80,340"]],
  ["the window gets narrower", { trigger: [400, 100, 160, 32] }, ["press trigger", "resize 500x480", "key ArrowDown", "resize 640x480", "press item:cherry"]],
  ["the window gets narrower than a long list", { items: "towns" }, ["key Tab", "key Tab", "key Enter", "key End", "resize 640x300", "resize 120x480", "key ArrowUp", "resize 640x480", "key Home"]],
  ["another window comes to the front", {}, ["press trigger", "key ArrowDown", "window inactive", "window active", "key ArrowDown", "press trigger", "key Escape", "window inactive", "window active", "key Enter", "window inactive", "window active", "type c"]],
  ["another window comes to the front during a drag", {}, ["move trigger", "down", "move item:cherry", "window inactive", "window active", "up", "press trigger"]],
  ["another window comes to the front while several values are chosen", { multiple: true }, ["press trigger", "press item:apple", "window inactive", "window active", "press trigger", "press item:cherry", "key Escape", "window inactive", "window active", "key End"]],
  ["tab moves on", {}, ["key Tab", "key Tab", "key Enter", "key Tab", "key Shift+Tab", "key Enter", "key Shift+Tab", "key Tab", "key Enter", "key End", "key Tab", "key Shift+Tab", "type c", "press trigger", "key Shift+Tab"]],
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
  "wait 600", "press trigger", "press trigger", "press 5,40", "move item:cherry", "move item:grape", "move item:orange",
  "press item:apple", "press item:mango", "press item:grape", "drag item:lemon", "drag item:banana", "switch",
]

const walks = Array.from({ length: 60 }, (_, seed) => {
  const next = random(seed + 1)
  const options = { multiple: next() < 0.3, loop: next() < 0.7, values: next() < 0.5 ? ["cherry"] : [], readOnly: next() < 0.1 }
  const steps = ["key Tab", "key Tab"]
  while (steps.length < 25) {
    const move = moves[Math.floor(next() * moves.length)]
    if (move.startsWith("drag ")) steps.push("move trigger", "down", `move ${move.slice(5)}`, "up")
    else if (move === "switch") steps.push("window inactive", "window active")
    else steps.push(move)
  }
  return [`walk ${seed + 1}`, options, steps]
})

const longMoves = [
  "key ArrowDown", "key ArrowUp", "key ArrowUp", "key Home", "key End", "key PageDown", "key PageDown", "key PageUp",
  "key Enter", "type h", "type o", "type c", "wait 600", "press trigger", "move 80,180", "move 80,350", "press 80,260",
  "wheel 100", "wheel 100", "wheel -100", "wheel 700", "wheel -700", "wheel 37",
]

const longWalks = Array.from({ length: 40 }, (_, seed) => {
  const next = random(seed + 1001)
  const pick = (list) => list[Math.floor(next() * list.length)]
  const options = {
    items: pick(["towns", "uneven"]), multiple: next() < 0.3, values: next() < 0.5 ? [`town${Math.floor(next() * 60)}`] : [],
    trigger: pick([[40, 100, 160, 32], [40, 60, 160, 32], [40, 400, 160, 32]]),
  }
  return [`long walk ${seed + 1}`, options, ["press trigger", ...Array.from({ length: 24 }, () => pick(longMoves))]]
})

export default {
  name: "select",
  cases: [...written, ...walks, ...longWalks].map(([name, given, steps]) => {
    const options = { ...defaults, ...given }
    return { name, options, steps, items: lists[options.items] }
  }),
}
