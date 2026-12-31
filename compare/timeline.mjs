const cases = [
  ["down", {}, ["key Tab", "key Tab", "key ArrowUp", "key ArrowUp", "key Shift+ArrowUp", "key ArrowRight", "key PageUp", "key Home", "key Tab", "key ArrowDown", "press packed", "press before", "key Tab"]],
  ["tab goes to the current event", { statuses: ["complete", "current", "upcoming", "upcoming"], loop: false }, ["key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Shift+Tab", "key Shift+Tab", "key Shift+Tab", "key Shift+Tab", "key End", "key ArrowDown"]],
  ["a feed", { feed: true }, ["press sent>more", "key PageDown", "key PageDown", "key PageUp", "key Control+PageUp", "press packed>more", "key PageUp"]],
  ["across", { orientation: "horizontal", rtl: true }, ["press packed", "key ArrowLeft", "key ArrowDown"]],
]

const style = `
  [data-part] { display: block; padding: 0; border: 0; width: 60px; height: 24px; }
  [data-part=events] { width: 200px; height: auto; margin: 0; }
  [role=listitem], article, [role=article] { display: flex; width: 200px; height: 30px; }
  [role=listitem] > span, [role=article] > span { width: 60px; }
`

export default { cases, style }
