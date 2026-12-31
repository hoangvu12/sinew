const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=after] { left: 620px; top: 460px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=viewport] { position: absolute !important; left: 40px; top: 40px; width: 420px; height: 320px; padding: 10px; }
  [data-slot=image-cropper-handle] { width: 12px; height: 12px; translate: -50% -50%; }
  [data-part=zoom] { position: absolute; left: 40px; top: 400px; width: 200px; height: 16px; margin: 0; }
  [data-part=rotate] { left: 300px; top: 400px; }
  [data-part=flip] { left: 340px; top: 400px; }
  [data-part=flip-down] { left: 380px; top: 400px; }
`

export default {
  style,
  cases: [
    ["loading, failing and another image", {}, ["load 800x600", "replace", "load 300x600", "fail", "load 80x60", "press selection", "key ArrowLeft"]],
    ["the first crop at a ratio", { aspectRatio: 2, minWidth: 700 }, ["load 800x600", "aspect 1", "aspect 0", "set 10,10,60,700"]],
    ["a crop of your own", { crop: "100,50,300,200" }, ["load 800x600", "load 400x300"]],
    ["dragging the selection", { crop: "100,50,300,200" }, ["load 800x600", "move 150,120", "down", "move 151,121", "move 190,150", "move 0,0", "up", "press selection"]],
    ["dragging its handles", { crop: "200,150,400,300" }, ["load 800x600", "move nw", "down", "move 100,100", "up", "move e", "down", "move 400,10", "up", "move s", "down", "move 100,150", "up", "move sw", "down", "move 600,0", "up", "move n", "down", "move 200,40", "up", "move w", "down", "move 100,300", "up", "move ne", "down", "move 300,70", "up"]],
    ["dragging with Shift", { crop: "200,150,400,200" }, ["load 800x600", "move se", "hold Shift", "down", "move 420,200", "release Shift", "move 421,200", "up"]],
    ["dragging at a ratio, no smaller than allowed", { crop: "200,150,400,300", aspectRatio: 4 / 3, minWidth: 100, minHeight: 90 }, ["load 800x600", "move se", "down", "move 160,300", "up", "move e", "down", "move 460,150", "up"]],
    ["escape puts it back", { crop: "100,50,300,200" }, ["load 800x600", "move 150,120", "down", "move 190,150", "key Escape", "move 200,160", "up"]],
    ["keys", { crop: "100,50,300,200" }, ["load 800x600", "press before", "key Tab", "key ArrowRight", "key Shift+ArrowDown", "type +", "type =", "type -", "type r", "hold Shift", "type R", "release Shift", "key Control+ArrowLeft", "key Tab", "key ArrowUp", "key ArrowLeft", "key Tab", "key Shift+ArrowRight", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key ArrowLeft", "type _", "key Tab", "key Tab"]],
    ["the most and the least it zooms", { crop: "100,50,300,200", maxZoom: 3 }, ["load 800x600", "zoom 9", "zoom 0", "focus", "type -"]],
    ["the zoom slider", { crop: "100,50,300,300" }, ["load 800x600", "move 140,408", "down", "move 180,408", "up", "key ArrowRight", "key Home", "key ArrowLeft", "key End"]],
    ["the buttons", { crop: "100,50,300,200" }, ["load 800x600", "press rotate", "press flip", "press flip-down", "key Enter", "press rotate", "press rotate", "unturn"]],
    ["turning at a ratio", { crop: "0,0,400,200", aspectRatio: 2, maxZoom: 2 }, ["load 800x600", "press rotate", "press rotate"]],
    ["a frame", { mode: "frame", aspectRatio: 1 }, ["load 800x600", "move 250,200", "down", "move 300,190", "up", "wheel -100", "move 200,150", "down", "move 230,190", "key Escape", "up", "type +", "key ArrowRight", "press rotate"]],
    ["a box is not zoomed by the wheel", { crop: "100,50,300,200" }, ["load 800x600", "move selection", "wheel -100"]],
    ["set by code", { crop: "100,50,300,200" }, ["load 800x600", "set 700,500,300,200 turn90 flipX", "set 0,0,20,20", "zoom 2", "set 0,0,900,900"]],
    ["disabled", { crop: "100,50,300,200" }, ["load 800x600", "disable", "move 150,120", "down", "move 190,150", "up", "press rotate", "press before", "key Tab", "set 0,0,80,60"]],
    ["refused", { crop: "100,50,300,200", refuse: "step-key" }, ["load 800x600", "press selection", "key ArrowRight", "type +"]],
  ],
}
