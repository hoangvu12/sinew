const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=viewport] { scrollbar-width: none; }
  [data-part=dots] { position: static; }
`

const pass = (page, ms, times) => page.evaluate(async ([ms, times]) => { for (let i = 0; i < times; i++) await window.pass(ms) }, [ms, times])

const words = {
  frames: (page, count) => pass(page, 16, Number(count)),
  async flick(page, target) {
    const [x, y] = target.split(",").map(Number)
    const [fromX, fromY] = await page.evaluate(() => window.mouse)
    for (let hop = 1; hop <= 4; hop++) {
      await page.mouse.move(fromX + ((x - fromX) * hop) / 4, fromY + ((y - fromY) * hop) / 4)
      await pass(page, 8, 1)
    }
    await page.mouse.up()
  },
}

const cases = [
  ["buttons", {}, ["press next", "frames 3", "frames 5", "frames 40", "press next", "frames 4", "press next", "frames 4", "press previous", "frames 40", "press previous", "press previous", "frames 40"]],
  ["dragged", {}, ["move 400,200", "down", "move 397,200", "move 360,205", "frames 2", "move 340,205", "frames 2", "up", "frames 4", "frames 40", "move 400,200", "down", "move 200,200", "frames 2", "up", "frames 40", "move 200,200", "down", "move 400,200", "frames 2", "move 430,200", "frames 2", "up", "frames 40"]],
  ["thrown", {}, ["move 400,200", "down", "flick 370,200", "frames 4", "frames 40", "move 400,200", "down", "flick 200,200", "frames 40", "down", "flick 230,200", "frames 40"]],
  ["loop", { loop: true }, ["press previous", "frames 5", "frames 40", "press next", "frames 5", "frames 40", "press next", "frames 3", "press next", "frames 3", "press next", "frames 40"]],
]

export default { cases, style, words, within: 3 }
