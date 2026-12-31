const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 60px; height: 24px; top: 40px; }
  [data-part=before] { left: 20px; }
  [data-part=trigger] { left: 100px; }
  [data-part=after] { left: 180px; }
`

const cases = [
  ["tab counts, a press or a popup that takes focus and gives it back doesn't", {}, ["press after", "key Shift+Tab", "key Enter", "key Escape", "key Tab", "key Shift+Tab"]],
]

export default { cases, style }
