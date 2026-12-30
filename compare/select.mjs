const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry" },
  { value: "grape", label: "Grape", disabled: true },
  { value: "lemon", label: "Old lemon" },
  { value: "mango", label: "Mango" },
  { value: "orange", label: "Orange" },
]

const letters = "abcdefghijklmnopqrstuvwxyz"
const towns = Array.from({ length: 60 }, (_, at) => ({
  value: `town${at}`, label: `${letters[(at * 7) % 26]}town ${at}`, disabled: at % 13 === 5,
}))
const lists = { fruits, towns, uneven: towns }

const defaults = {
  items: "fruits", scrollPadding: 0,
  values: [], multiple: false, readOnly: false, disabled: false, loop: true,
  side: "bottom", align: "start", trigger: [40, 100, 160, 32], refuse: "", rtl: false, animated: false,
}

const cases = [
  ["each key opens it, and closing gives focus back", { values: ["cherry"] }, ["key Tab", "key Tab", "key Enter", "key Escape", "key Space", "key Escape", "key ArrowDown", "key Escape", "key ArrowUp", "key Escape", "key Home", "key Escape", "key End"]],
  ["arrows skip a disabled item and go around", {}, ["key Tab", "key Tab", "key Enter", "key ArrowUp", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown"]],
  ["arrows stop at the ends", { loop: false }, ["key Tab", "key Tab", "key Enter", "key ArrowUp", "key End", "key ArrowDown", "disable orange", "key ArrowDown"]],
  ["enter, space and alt with up choose", {}, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "key Enter", "key Enter", "key ArrowDown", "key Space", "key Enter", "key ArrowDown", "key Alt+ArrowUp", "key Enter", "key Enter"]],
  ["typing in the open list", {}, ["key Tab", "key Tab", "key Enter", "type b", "type b", "type b", "wait 600", "type b", "type l", "wait 600", "type g", "wait 600", "type b", "key Escape", "type m", "wait 600", "key Enter", "type o", "type l", "type d", "key Space", "wait 600", "key Space"]],
  ["typing on the closed list", {}, ["key Tab", "key Tab", "type b", "type b", "wait 600", "type g", "type m", "type m", "wait 600", "type o", "type l", "type d", "key Space"]],
  ["pressing and pointing", {}, ["press trigger", "press trigger", "press trigger", "press 5,40", "press trigger", "move item:cherry", "move item:grape", "move item:mango", "key ArrowDown", "move item:mango", "press item:grape", "press item:lemon", "press trigger"]],
  ["press, drag and release", {}, ["move trigger", "down", "move item:lemon", "up", "move trigger", "down", "move item:grape", "up", "press 5,40", "move trigger", "down", "move 5,40", "up"]],
  ["press, drag and release in a long list and below it", { items: "towns", values: ["town29"] }, ["move trigger", "down", "move 80,400", "up", "move trigger", "down", "move 80,476", "up"]],
  ["a list on top of its trigger", { trigger: [40, 60, 160, 400] }, ["press trigger", "key Escape", "move trigger", "down", "wait 300", "up"]],
  ["a refused value", { values: ["apple"], refuse: "banana" }, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "key Enter"]],
  ["read only", { values: ["apple"], readOnly: true }, ["key Tab", "key Tab", "type b", "key Enter", "key ArrowDown", "key Enter", "press item:cherry"]],
  ["disabled", { disabled: true }, ["key Tab", "key Tab", "press trigger"]],
  ["an item becomes disabled", {}, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "disable banana", "key Enter", "key ArrowDown", "key ArrowUp"]],
  ["an item goes away", {}, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "remove banana", "key ArrowDown", "key ArrowDown", "key Escape"]],
  ["several values", { multiple: true }, ["key Tab", "key Tab", "key Enter", "key Enter", "key ArrowDown", "key Space", "press item:apple", "press item:mango", "key Alt+ArrowUp", "type c", "key Enter", "press item:lemon", "window inactive"]],
  ["above, centered", { side: "top", align: "center", trigger: [300, 300, 40, 32] }, ["press trigger"]],
  ["to the right, centered", { side: "right", align: "center", trigger: [40, 200, 160, 32] }, ["press trigger"]],
  ["to the left, at the end", { side: "left", align: "end", trigger: [400, 300, 60, 32] }, ["press trigger"]],
  ["right to left", { rtl: true, trigger: [300, 100, 40, 32] }, ["press trigger"]],
  ["a long list with rows of uneven heights keeps the highlighted item in view", { items: "uneven", scrollPadding: 10 }, ["key Tab", "key Tab", "key Enter", "key End", "key ArrowUp", "key Home", "key PageDown", "key PageUp", "key ArrowDown", "type h", "type t", "wait 600", "type o"]],
  ["a long list beside its trigger", { items: "towns", side: "right", align: "center", trigger: [40, 200, 160, 32] }, ["press trigger"]],
  ["the wheel", { items: "towns" }, ["press trigger", "move 80,200", "wheel 100", "wheel -60", "wheel 100 100 100", "key ArrowDown", "wheel 5000", "wheel -900"]],
  ["the window changes size", { items: "towns", values: ["town30"], trigger: [400, 300, 160, 32] }, ["press trigger", "resize 640x380", "key ArrowDown", "key End", "resize 640x700", "key ArrowUp", "resize 440x700", "key Home"]],
  ["another window comes to the front", {}, ["press trigger", "window inactive", "window active", "press trigger", "key Escape", "window inactive", "window active", "key Enter", "key Escape", "window inactive", "back at 630,470"]],
  ["tab goes on from the trigger", {}, ["key Tab", "key Tab", "key Enter", "key Tab", "key Shift+Tab", "key Enter", "key Shift+Tab"]],
  ["presses of a screen reader", {}, ["activate trigger", "activate item:cherry", "activate trigger"]],
  ["animated", { items: "towns", values: ["town30"], animated: true }, ["press trigger", "key End", "wait 700", "key ArrowUp", "key Escape", "press trigger", "wait 700", "key Escape", "wait 700"]],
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

const longMoves = [
  "key ArrowDown", "key ArrowUp", "key ArrowUp", "key Home", "key End", "key PageDown", "key PageDown", "key PageUp",
  "key Enter", "type h", "type o", "type c", "wait 600", "press trigger", "move 80,180", "move 80,350", "press 80,260",
  "wheel 100", "wheel 100", "wheel -100", "wheel 700", "wheel -700", "wheel 37",
]

const pick = (list, next) => list[Math.floor(next() * list.length)]

function shortWalk(seed) {
  const next = random(seed)
  const options = { multiple: next() < 0.3, loop: next() < 0.7, values: next() < 0.5 ? ["cherry"] : [], readOnly: next() < 0.1 }
  const steps = ["key Tab", "key Tab"]
  while (steps.length < 25) {
    const move = pick(moves, next)
    if (move.startsWith("drag ")) steps.push("move trigger", "down", `move ${move.slice(5)}`, "up")
    else if (move === "switch") steps.push("window inactive", "window active")
    else steps.push(move)
  }
  return [`walk ${seed}`, options, steps]
}

function longWalk(seed) {
  const next = random(seed)
  const options = {
    items: pick(["towns", "uneven"], next), multiple: next() < 0.3, values: next() < 0.5 ? [`town${Math.floor(next() * 60)}`] : [],
    trigger: pick([[40, 100, 160, 32], [40, 60, 160, 32], [40, 400, 160, 32]], next),
  }
  return [`walk ${seed}`, options, ["press trigger", ...Array.from({ length: 24 }, () => pick(longMoves, next))]]
}

const whole = ([name, given, steps]) => {
  const options = { ...defaults, ...given }
  return { name, options, steps, items: lists[options.items] }
}

export default {
  cases: cases.map(whole),
  walk: (seed) => whole(seed % 2 ? shortWalk(seed) : longWalk(seed)),
}
