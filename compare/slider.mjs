const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=control] { position: absolute; left: 40px; top: 60px; }
  [data-part=control][data-orientation=horizontal] { width: 200px; padding: 10px 0; }
  [data-part=control][data-orientation=vertical] { height: 200px; padding: 0 10px; }
  [data-part=track][data-orientation=horizontal] { height: 4px; }
  [data-part=track][data-orientation=vertical] { width: 4px; height: 200px; }
  [data-slot=slider-thumb] { width: 20px; height: 20px; }
  [data-part=text] { position: absolute; left: 300px; top: 60px; }
`

const cases = [
  ["a thumb pressed off its center stays under the mouse", { values: [50] }, ["move 146,72", "down", "move 186,72", "move 2,72", "up"]],
  ["keys move it, and it is saved when they come up", { values: [50], largeStep: 20 }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowDown", "key Shift+ArrowUp", "key PageDown", "hold ArrowRight", "hold ArrowRight", "release ArrowRight", "hold ArrowRight", "hold ArrowLeft", "release ArrowLeft", "key End", "key Home", "key ArrowLeft", "hold ArrowRight", "key Tab", "key Shift+Tab", "key Shift+Tab"]],
  ["the mouse leaves no outline", { values: [20, 60], ring: true }, ["press 150,72", "move 80,72", "down", "move 100,72", "up"]],
  ["escape puts it back", { values: [50] }, ["move 100,72", "down", "move 200,72", "key Escape", "move 90,72", "up"]],
  ["two thumbs never pass each other", { values: [20, 60], minStepsBetweenThumbs: 10 }, ["press 100,72", "down", "move 200,72", "up", "press 220,72", "key Tab", "key Shift+Tab", "key End", "key Home"]],
  ["thumbs closer than they may be", { values: [3, 5], minStepsBetweenThumbs: 10 }, ["key Tab", "key Tab", "key ArrowRight"]],
  ["thumbs on one value part the way they are dragged", { values: [50, 50] }, ["move 140,72", "down", "move 140,80", "move 180,72", "up", "key Home", "move 140,72", "down", "move 80,72", "up"]],
  ["a press beside thumbs on one value", { values: [50, 50, 50] }, ["press 200,72", "press 80,72"]],
  ["steps that don't fit the end, and decimals", { values: [0.3], min: 0.1, max: 1, step: 0.2505 }, ["press 235,72", "key Home", "key ArrowRight", "key Shift+ArrowRight"]],
  ["from the bottom up", { values: [30, 80], orientation: "vertical" }, ["press 62,200", "key ArrowUp", "press 62,70"]],
  ["from the right", { values: [30, 80], rtl: true }, ["press 200,72", "key ArrowRight", "key ArrowUp"]],
  ["thumbs that stay inside the track", { values: [0, 100], thumbAlignment: "edge" }, ["press 100,72", "press 236,72"]],
  ["read-only and disabled", { values: [50], readOnly: true }, ["key Tab", "key Tab", "key ArrowRight", "press 100,72", "disable", "press before", "key Tab"]],
  ["a share in percent", { values: [0.3333], max: 1, step: 0.01, format: "percent" }, ["press before"]],
]

export default { cases, style }
