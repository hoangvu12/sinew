const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=viewport] { scrollbar-width: none; }
  [data-part=popup] { position: relative; margin: 0 auto; flex: none; outline: 0; user-select: none; }
  [data-slot=toast-region] { width: 300px; height: 40px; margin: 20px; padding: 0; border: 0; }
  [data-part=toast] { width: 300px; height: 40px; }
`

const words = {
  frames: (page, count) => page.evaluate(async (count) => { for (let i = 0; i < count; i++) await window.pass(16) }, Number(count)),
}

const cases = [
  ["a carousel's pages", {}, ["move 500,400", "frames 130", "frames 40", "press next", "frames 40", "press dot2", "frames 40", "key ArrowLeft", "frames 40", "move 250,50", "down", "move 50,50", "frames 2", "up", "frames 40", "page 1", "frames 40"]],
  ["a drawer", {}, ["press trigger", "frames 40", "move 320,300", "down", "move 320,460", "frames 10", "up", "frames 40"]],
  ["the app's answer to a toast", {}, ["press wifi", "press wifi", "tell", "frames 40", "press undo", "frames 40"]],
]

export default { cases, style, words }
