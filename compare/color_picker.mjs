const style = `
  button, input { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=surface] { position: absolute !important; left: 40px; top: 40px; width: 200px; height: 100px; }
  [data-part=track] { position: absolute !important; left: 40px; top: 160px; width: 200px; height: 20px; }
  [data-part=column] { position: absolute !important; left: 260px; top: 40px; width: 20px; height: 100px; }
  [data-part=area], [data-part=slider], [data-part=alpha] { width: 12px; height: 12px; }
  [data-part=area] { transform: translate(-50%, -50%); }
  [dir=rtl] [data-part=area] { transform: translate(50%, -50%); }
  [data-part=slider] { top: 4px; transform: translateX(-50%); }
  [dir=rtl] [data-part=slider] { transform: translateX(50%); }
  [data-part=alpha] { left: 4px; transform: translateY(50%); }
  [data-part=text] { left: 40px; top: 200px; width: 200px; }
  [data-part=number] { left: 260px; top: 200px; width: 80px; }
  [data-part=red] { left: 40px; top: 240px; }
  [data-part=sky] { left: 70px; top: 240px; }
  [data-part=clear] { left: 100px; top: 240px; }
  [data-part=odd] { left: 130px; top: 240px; }
  [data-part=after] { left: 620px; top: 460px; }
`

export default {
  style,
  cases: [
    ["dragging", { value: "#336699" }, ["move 200,60", "down", "move 201,60", "move 20,20", "up", "press 40,139", "move 60,170", "down", "move 400,20", "up", "press 270,90", "press 270,45"]],
    ["keys", { value: "#336699" }, ["press before", "key Tab", "hold ArrowRight", "hold ArrowRight", "release ArrowRight", "hold ArrowRight", "hold ArrowLeft", "release ArrowLeft", "key Shift+ArrowUp", "key PageUp", "key PageDown", "key End", "key Home", "key ArrowLeft", "key Control+ArrowRight", "hold ArrowDown", "press before", "key Tab", "key Tab", "key ArrowUp", "key Shift+ArrowLeft", "key PageUp", "key Home", "key ArrowDown", "key End", "key Tab", "key ArrowDown", "key ArrowRight", "key Tab"]],
    ["right to left", { value: "#336699", rtl: true, canvas: true }, ["press 60,60", "press 60,170", "key ArrowLeft", "press area", "key ArrowLeft", "press red", "key ArrowLeft"]],
    ["red, green and blue", { value: "tomato", space: "srgb" }, ["press 140,60", "press 221,170", "key ArrowLeft"]],
    ["lightness", { value: "tomato", space: "hsl", channel: "chroma" }, ["press 140,60", "press 140,170"]],
    ["past the edge of the gamut", { value: "oklch(0.62 0.19 259)", space: "oklch", canvas: true }, ["move 230,50", "down", "up", "press slider", "hold ArrowRight", "release ArrowRight", "press sky"]],
    ["wide colors", { value: "color(display-p3 0 1 0)", space: "oklch", gamut: "p3", format: "display-p3", canvas: true }, ["press 200,60", "set oklch(0.7 0.4 145.64)"]],
    ["any color", { value: "oklch(0.62 0.19 259)", space: "oklch", gamut: false }, ["press 230,60"]],
    ["other channels, written another way", { value: "#336699", x: "hue", y: "saturation", channel: "brightness", format: "oklch" }, ["press 140,60", "press 140,170"]],
    ["typing a color", { value: "#336699" }, ["press text", "key Control+a", "type teal", "key Enter", "key Control+a", "type nocolor", "key Enter", "key Control+a", "type red", "key Escape", "key Control+a", "type hsl(0 0% 50%)", "press before"]],
    ["typing a number", { value: "rebeccapurple" }, ["press number", "key Control+a", "type 270", "key Enter", "key Control+a", "type 5a0", "key Enter", "key Control+a", "type 400", "key Enter", "key ArrowDown", "key Control+a", "type 20", "key ArrowUp", "key Control+a", "key Backspace", "press before"]],
    ["swatches", { value: "rebeccapurple" }, ["press after", "key Shift+Tab", "key ArrowRight", "key Enter", "key ArrowDown", "key Shift+ArrowUp", "key ArrowRight", "key Enter", "key ArrowRight", "key Home", "key End", "press clear", "press clear", "key ArrowLeft", "key Tab", "key Shift+Tab"]],
    ["set by code", { value: "#336699" }, ["press 40,60", "space hsl", "set nocolor", "set color(display-p3 0 1 0)", "set #ff000080", "space oklch", "reset", "press after", "focus"]],
    ["read-only", { value: "#336699", readOnly: true }, ["press 60,60", "press before", "key Tab", "key ArrowUp", "press red", "key Enter", "press text", "type 1", "press number", "key ArrowUp", "press after", "key Shift+Tab"]],
    ["disabled", { value: "#336699" }, ["press before", "disable", "press 90,60", "press before", "key Tab", "set red"]],
    ["disabled in the middle of a drag", { value: "#336699", animated: true }, ["move 60,60", "down", "move 70,60", "disable", "move 90,60", "up", "press before", "wait 100"]],
    ["refused", { value: "#336699", refuse: "drag" }, ["move 60,60", "down", "move 90,60", "up"]],
  ],
}
