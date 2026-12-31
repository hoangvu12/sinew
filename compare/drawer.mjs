const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=popup], [data-part=inner] { position: relative; margin: 0 auto; flex: none; outline: 0; user-select: none; }
  [data-part=popup][data-side=left], [data-part=popup][data-side=right] { margin: 0; }
  [data-part=backdrop] { position: fixed; inset: 0; }
  [data-part=list] { overflow-y: auto; }
  [data-part=list] > div { height: 400px; }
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
  ["dragged and let go", {}, ["press trigger", "frames 3", "frames 40", "move 440,460", "down", "move 460,455", "move 460,500", "up", "move 440,460", "down", "move 440,463", "move 440,430", "move 440,470", "up", "frames 4", "frames 40", "move 440,245", "down", "move 440,520", "up", "frames 4", "frames 40"]],
  ["thrown", { snaps: [0.25, 0.5, 1], start: 0.5, size: 400 }, ["press trigger", "frames 40", "move 440,460", "down", "flick 440,440", "frames 4", "frames 40", "down", "flick 440,470", "frames 4", "frames 40", "down", "flick 440,350", "frames 40", "down", "flick 440,400", "frames 40", "move 440,440", "down", "flick 450,475", "frames 6", "frames 40"]],
  ["the handle", { snaps: [120, "content"] }, ["press trigger", "frames 40", "press handle", "frames 5", "frames 40", "key Enter", "frames 40", "key ArrowUp", "frames 40", "key ArrowUp", "key ArrowDown", "key End", "key Home", "frames 40", "move 320,370", "down", "move 320,300", "up", "frames 40"]],
  ["from the right", { side: "right", snaps: [100, "content"] }, ["press trigger", "frames 4", "frames 40", "key ArrowLeft", "frames 40", "key ArrowRight", "frames 40", "move 600,400", "down", "move 560,410", "up", "frames 5", "frames 40", "down", "move 400,410", "up", "frames 40", "press close", "frames 6", "frames 40"]],
  ["from the end, right to left", { side: "end", rtl: true, snaps: [100, "content"] }, ["press trigger", "frames 4", "frames 40", "key ArrowRight", "frames 40", "key ArrowLeft", "frames 40", "move 60,400", "down", "flick 20,400", "frames 4", "frames 40"]],
  ["from the top", { side: "top", snaps: [100, "content"] }, ["press trigger", "frames 4", "frames 40", "key ArrowDown", "frames 40", "key ArrowUp", "frames 40", "move 440,80", "down", "move 450,130", "move 450,240", "up", "frames 40", "move 440,200", "down", "move 440,60", "up", "frames 4", "frames 40"]],
  ["it may not be dismissed", { dismissible: false, snaps: [120, "content"] }, ["press trigger", "frames 40", "key Escape", "frames 4", "frames 40", "press 40,300", "frames 40", "move 440,440", "down", "move 440,470", "move 440,479", "up", "frames 4", "frames 40", "move 440,400", "down", "flick 440,440", "frames 4", "frames 40"]],
  ["caught on its way", { snaps: [0.25, 0.5, 1], size: 400 }, ["press trigger", "frames 40", "press handle", "frames 2", "move 440,470", "down", "move 440,472", "up", "frames 40", "press handle", "frames 6", "move 440,300", "down", "move 440,470", "frames 2", "up", "frames 40", "move handle", "down", "up", "frames 6", "down", "up", "frames 40", "press handle", "frames 40", "key Home", "frames 24", "key End", "frames 10", "frames 40"]],
  ["one stop at a time", { snaps: [0.25, 0.5, 1], size: 460, skip: false }, ["press trigger", "frames 40", "move 440,460", "down", "flick 440,400", "frames 40", "down", "flick 440,470", "frames 40"]],
  ["beside a page that stays usable", { snaps: [0.25, 0.75], above: 0.25, size: 400 }, ["press trigger", "press before", "frames 40", "press before", "move 440,460", "down", "move 440,300", "up", "press before", "frames 40", "press before", "frames 40", "press trigger", "frames 40", "press handle", "frames 40", "press handle", "frames 5", "frames 40", "press before", "key Tab", "move 440,365", "down", "move 440,520", "up"]],
  ["content that scrolls", { snaps: [200, "content"] }, ["press trigger", "frames 40", "move 220,400", "down", "move 220,350", "move 220,330", "up", "frames 40", "move 220,400", "down", "move 220,370", "move 220,380", "move 220,460", "up", "frames 40", "wheel 40", "move 220,400", "down", "move 220,460", "up", "frames 40"]],
  ["content that scrolls first", { snaps: [200, "content"], expandOnScroll: false }, ["press trigger", "frames 40", "move 220,400", "down", "move 220,350", "move 220,330", "up", "down", "move 220,430", "up", "frames 40", "frames 40"]],
  ["one inside another", {}, ["press trigger", "frames 40", "press nest", "frames 4", "frames 40", "move 400,440", "down", "move 400,450", "move 400,470", "up", "frames 4", "frames 40", "key Escape", "frames 40", "press nest", "frames 40", "close outer", "frames 40"]],
  ["it changes size", { snaps: [120, "content"] }, ["press trigger", "frames 40", "size 100", "frames 40", "move 440,460", "down", "size 110", "frames 5", "move 440,450", "move 440,440", "up", "size 240", "frames 5", "frames 40", "size 300", "frames 5", "frames 40", "size 200", "frames 5", "frames 40", "points 80,150", "frames 5", "frames 40", "points 60", "frames 40", "resize 640x400", "frames 40"]],
  ["moved from code", { snaps: [0.25, 0.5, "content"], start: 0.5, size: 400 }, ["snap 0.25", "open it", "frames 40", "snap 0.5", "frames 5", "frames 40", "close it", "frames 4", "snap content", "frames 40", "press trigger", "frames 40", "close it", "frames 4", "press trigger", "frames 4", "frames 40", "close it", "frames 40", "open it", "frames 40"]],
  ["the app says no", { snaps: [120, "content"], refuses: ["close", "snap content"] }, ["press trigger", "frames 40", "press handle", "frames 40", "move 440,440", "down", "move 440,300", "up", "frames 4", "frames 40", "move 440,440", "down", "flick 440,475", "frames 4", "frames 40", "key Escape", "frames 40"]],
  ["open from the start", { open: true, snaps: [0.25, 0.5], start: 0.5, above: 0.5 }, ["press before", "key Escape", "press first", "key Escape", "frames 40"]],
  ["with less motion", { reduces: true, snaps: [120, "content"] }, ["press trigger", "frames 4", "frames 40", "press handle", "frames 4", "frames 40", "press before", "frames 4", "frames 40"]],
  ["a popover as a sheet", { popover: true }, ["press trigger", "frames 4", "frames 40", "press 40,300", "frames 40", "press trigger", "frames 40", "move 440,460", "down", "flick 440,475", "frames 40"]],
]

export default { cases, style, words, within: 3 }
