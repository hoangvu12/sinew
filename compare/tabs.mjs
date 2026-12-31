const cases = [
  ["one tab stop, and arrows select", {}, ["key Tab", "key Tab", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key Home", "key End", "key Home", "key ArrowDown", "key ArrowRight", "key Tab", "key Tab", "key Shift+Tab", "key Shift+Tab", "key Shift+Tab"]],
  ["tab past a tab that arrows only focused", { activation: "manual" }, ["key Tab", "key Tab", "key ArrowRight", "key Enter", "key ArrowRight", "key Enter", "key ArrowRight", "key Space", "key ArrowRight", "key Tab", "key Shift+Tab", "key ArrowRight", "key Shift+Tab", "key Tab"]],
  ["stopping at the ends", { loop: false }, ["press tab:sent", "key ArrowRight", "key Home", "key ArrowLeft"]],
  ["vertical", { orientation: "vertical" }, ["press tab:home", "key ArrowRight", "key ArrowDown", "key ArrowUp"]],
  ["right to left", { rtl: true }, ["press tab:home", "key ArrowLeft", "key ArrowRight"]],
  ["the selected tab goes away", {}, ["press tab:inbox", "remove inbox", "press tab:sent", "remove home"]],
  ["a row that is too long", { narrow: true, starts: "sent" }, ["key Tab", "scroll 0", "press tab:inbox", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key Home", "select sent", "scroll 90", "select home"]],
  ["one too long, from the right", { narrow: true, rtl: true }, ["press tab:home", "key ArrowLeft", "key ArrowRight", "key ArrowRight"]],
  ["tabs that wait for Enter, in a row that is too long", { narrow: true, activation: "manual" }, ["press tab:home", "key ArrowRight", "key End", "key Enter", "key Home"]],
  ["held keys", {}, ["press tab:home", "key Control+ArrowRight", "key Shift+ArrowRight", "key Alt+End"]],
]

const style = `
  [data-part=list] { position: absolute; left: 40px; top: 100px; display: flex; }
  [data-part=list][data-orientation=vertical] { flex-direction: column; }
  [data-narrow] { width: 130px; overflow-x: auto; scrollbar-width: none; }
  [data-narrow] [role=tab] { flex: none; }
  [role=tab] { width: 80px; height: 32px; padding: 0; border: 0; }
  [role=tabpanel] { position: absolute; left: 40px; top: 300px; width: 200px; height: 60px; }
`

export default { cases, style }
