const style = `
  button { position: absolute; padding: 0; border: 0; }
  [data-part=before] { left: 0; top: 0; width: 20px; height: 20px; }
  [data-part=after] { right: 0; bottom: 0; width: 20px; height: 20px; }
  [data-part=field] { position: absolute; left: 40px; top: 400px; width: 200px; height: 30px; }
  [data-part=zone] { position: absolute; left: 40px; top: 40px; width: 300px; height: 120px; }
  [data-part=trigger] { left: 20px; top: 20px; width: 100px; height: 30px; }
  [data-part=inner] { position: absolute; left: 180px; top: 20px; width: 100px; height: 80px; }
  [data-part=list] { position: absolute; left: 40px; top: 200px; width: 300px; }
  [data-part^=item] { position: relative; height: 30px; }
  [data-part^=remove] { right: 0; top: 3px; width: 24px; height: 24px; }
`
const three = "a.png,b.pdf,c.txt"

export default {
  style,
  cases: [
    ["choosing one", {}, ["press trigger", "chooses a.png", "key Enter", "chooses b.pdf", "press trigger", "chooses c.txt,d.txt", "open"]],
    ["choosing several", { multiple: true, accept: "image/*, .Pdf" }, ["chooses a.png,b.txt,C.PDF,d.jpg", "press trigger", "press trigger"]],
    ["choosing a folder", { directory: true }, ["chooses a.png,b.pdf", "press trigger"]],
    ["the limits", { multiple: true, accept: ".png", minSize: 5, maxSize: 20, maxFiles: 2 }, ["drag zone a.png,b.txt", "drag zone b.txt", "drag zone a.png,b.png,c.png", "leave", "drag zone a.png", "drop", "drag zone a.txt:30,b.png:3,c.png:20,d.png", "drop", "drag zone e.png", "drop"]],
    ["one file at a time", { accept: ".pdf", files: "a.pdf" }, ["drag zone b.png", "drop", "drag zone b.pdf,c.pdf", "drop", "drag zone d.pdf", "drop"]],
    ["a check of your own", { multiple: true, unique: true, files: "a.png" }, ["drag zone a.png,b.png,b.png", "drop"]],
    ["dragging in and out", { multiple: true, nested: "true" }, ["drag zone a.png", "drag inner a.png", "drop", "drag inner a.png", "drag zone a.png", "drag nowhere a.png", "drop"]],
    ["a disabled zone inside", { nested: "disabled" }, ["drag inner a.png", "drop"]],
    ["dropping anywhere", { whole: true, nested: "true" }, ["drag nowhere a.png", "drop", "drag inner b.png", "drop"]],
    ["the list", { multiple: true, files: three }, ["press before", "key Tab", "key Tab", "key ArrowDown", "key ArrowRight", "key ArrowRight", "key ArrowUp", "key Tab", "key Shift+Tab", "key Home", "key ArrowLeft", "key End", "key Control+Backspace", "key Backspace", "key Home", "key Delete", "key Delete", "key Enter"]],
    ["the remove buttons", { multiple: true, files: three }, ["press before", "activate remove0", "press remove1", "press remove1"]],
    ["right to left", { multiple: true, files: three, rtl: true }, ["press before", "key Tab", "key Tab", "key ArrowLeft", "key ArrowRight"]],
    ["pasting", { multiple: true }, ["press before", "copy files a.png", "key Control+v", "key Tab", "copy files a.png", "key Control+v", "copy cells b.png", "key Control+v", "press field", "copy files c.png", "key Control+v"]],
    ["pasting into a field", { multiple: true, paste: true }, ["press field", "copy cells a.png", "key Control+v", "copy files b.png", "key Control+v"]],
    ["disabled", { multiple: true, files: three, disabled: true }, ["chooses d.png", "press trigger", "open", "drag zone d.png", "drop", "press before", "key Tab", "key ArrowDown", "key Delete", "press remove0", "take", "add d.png"]],
    ["refused", { multiple: true, files: "a.png,b.png", refuse: "b.png" }, ["press before", "key Tab", "key Tab", "key Delete", "take"]],
    ["words of your own", { multiple: true, quiet: true }, ["add a.png", "take"]],
    ["from code", { multiple: true, accept: ".png", files: "a.png,b.png" }, ["add c.png,d.txt", "turn", "take", "set e.txt", "set "]],
  ],
}
