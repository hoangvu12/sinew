import { formatShortcut, matchesShortcut } from "@ui-sdk/core"

const codes = { "/": "Slash", ",": "Comma" }

function pressed(keys) {
  const names = keys.split("+")
  const name = names.at(-1)
  const [ctrlKey, shiftKey, altKey, metaKey] = ["Control", "Shift", "Alt", "Meta"].map((held) => names.includes(held))
  const typed = shiftKey && name === "/" ? "?" : name
  const code = codes[name] ?? `Key${name.toUpperCase()}`
  return { key: typed, code, ctrlKey, shiftKey, altKey, metaKey }
}

const table = {
  windows: { answer: (keys) => formatShortcut(keys, false).replace(/[⁦⁩]/g, ""), rows: [["ctrl+alt+delete"], ["esc"], ["alt+up"], ["mod+left"]] },
  mac: { answer: (keys) => formatShortcut(keys, true).replace(/[⁦⁩]/g, ""), rows: [["ctrl+alt+delete"], ["shift+enter"], ["esc"], ["alt+up"], ["mod+left"], ["ctrl+space"], ["pageup"]] },
  matches: {
    answer: (press, keys) => matchesShortcut(pressed(press), keys, false),
    rows: [
      ["k", "mod+k"],
      ["Shift+/", "shift+?"], ["Alt+,", "alt+,"],
      ["ArrowUp", "up"], ["Escape", "Esc"], ["Meta+k", "cmd+k"],
    ],
  },
}

export default { table }
