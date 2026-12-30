import { formatShortcut, matchesShortcut } from "@ui-sdk/core"

const shifted = { "/": "?", ",": "<", 1: "!" }
const codes = { "/": "Slash", ",": "Comma" }

function pressed(keys) {
  const names = keys.split("+")
  const name = names.at(-1)
  const [ctrlKey, shiftKey, altKey, metaKey] = ["Control", "Shift", "Alt", "Meta"].map((held) => names.includes(held))
  const typed = shiftKey && name.length === 1 ? (shifted[name] ?? name.toUpperCase()) : name
  const code = codes[name] ?? (/^\d$/.test(name) ? `Digit${name}` : `Key${name.toUpperCase()}`)
  return { key: name === "Space" ? " " : typed, code, ctrlKey, shiftKey, altKey, metaKey }
}

const shown = [
  "mod+shift+z mod+y", "ctrl+alt+delete", "shift+enter", "esc", "alt+up", "mod+left", "ctrl+space", "pageup", "g then i", "f6", "mod+,",
]

const table = {
  windows: { answer: (keys) => formatShortcut(keys, false).replace(/[⁦⁩]/g, ""), rows: shown.map((keys) => [keys]) },
  mac: { answer: (keys) => formatShortcut(keys, true).replace(/[⁦⁩]/g, ""), rows: [...shown, "shift+mod+o"].map((keys) => [keys]) },
  matches: {
    answer: (press, keys) => matchesShortcut(pressed(press), keys, false),
    rows: [
      ["Control+k", "mod+k"], ["Control+Shift+k", "mod+k"], ["k", "mod+k"], ["Control+y", "mod+shift+z mod+y"], ["Shift+a", "a"],
      ["Shift+/", "?"], ["Shift+/", "shift+?"], ["Shift+/", "/"], ["Shift+,", "shift+,"], ["Alt+,", "alt+,"], ["Shift+1", "shift+1"], ["Shift+1", "1"],
      ["ArrowUp", "up"], ["Escape", "Esc"], ["F6", "f6"], ["Control+Space", "ctrl+space"], ["Meta+k", "cmd+k"], ["i", "g then i"],
    ],
  },
}

export default { table }
