const style = `
  button { display: block; width: 100px; height: 30px; margin: 0; padding: 0; border: 0; flex: none; }
  [data-part=before] { position: absolute; left: 0; top: 0; width: 20px; height: 20px; }
  [data-part=after] { position: absolute; left: 0; top: 440px; width: 20px; height: 20px; }
  [data-part=list] { padding: 10px; display: flex; flex-direction: column; gap: 10px; }
  [data-part=list][data-wide] { flex-direction: row; width: 1330px; }
  [data-part=inner] { height: 80px; overflow: auto; scrollbar-width: none; flex: none; }
`

const tab = (count) => Array(count).fill("key Tab")
const back = (count) => Array(count).fill("key Shift+Tab")

const cases = [
  ["tab through a long list and back", {}, [...tab(13), ...back(12)]],
  ["tab through a wide scroll area", { area: true, wide: true }, [...tab(8), ...back(4)]],
  ["a list inside the list", { nested: true }, [...tab(21), ...back(12)]],
  ["a closed panel is no stop", { folded: true }, [...back(2)]],
  ["focus on a part that shows in half", { area: true }, ["scroll 25", "focus b1", "scroll 5", "focus b5", "scroll 300", "press after", "key Shift+Tab", "key Shift+Tab"]],
  ["a press on a part that shows in half", { area: true }, ["scroll 30", "press 60,45", "scroll 200", "window inactive", "window active"]],
  ["focus on a part taller than the room", { area: true, tall: true }, ["scroll 200", "focus b4", "focus b3", "focus b4"]],
  ["shown from code", { area: true }, ["show b9", "show b8", "show b2"]],
  ["shown from code, across", { area: true, wide: true }, ["show b9", "show b8", "show b2"]],
  ["focus from code", {}, ["focus b9", "focus b2", "focus b12"]],
]

export default { cases, style }
