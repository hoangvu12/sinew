const style = `
  [data-part] { position: absolute; padding: 0; margin: 0; border: 0; }
  [data-part=viewport] { scrollbar-width: none; }
  [data-part=dots] { position: static; }
`

const pass = (page, ms, times) => page.evaluate(async ([ms, times]) => { for (let i = 0; i < times; i++) await window.pass(ms) }, [ms, times])

const words = {
  frames: (page, count) => pass(page, 16, Number(count)),
  async roll(page, ways) {
    await page.mouse.wheel(...ways.split(",").map(Number))
    await page.waitForTimeout(700)
    await pass(page, 16, 100)
  },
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
  ["buttons", {}, ["press next", "frames 4", "press previous", "frames 4", "frames 40", "press previous"]],
  ["dragged", {}, ["move 400,200", "down", "move 397,200", "move 360,205", "frames 2", "up", "frames 4", "frames 40", "move 400,200", "down", "move 200,200", "frames 2", "up", "frames 40", "move 400,200", "down", "move 395,220", "move 300,230", "frames 2", "up", "frames 10"]],
  ["dragged past the start", { slides: 2 }, ["move 200,200", "down", "move 300,200", "frames 2", "move 400,200", "frames 2", "up", "frames 4", "frames 40"]],
  ["thrown past pages", { skipSnaps: true }, ["move 400,200", "down", "flick 200,200", "frames 4", "frames 40"]],
  ["thrown anywhere", { dragFree: true }, ["move 200,200", "down", "flick 240,200", "frames 4", "frames 40", "move 400,200", "down", "flick 390,200", "frames 4", "frames 40", "move 200,200", "down", "up", "frames 40", "move 400,200", "down", "flick 350,200", "frames 4", "frames 40", "move 200,200", "down", "flick 400,200", "frames 4", "frames 40", "press next", "frames 40"]],
  ["caught", {}, ["press next", "frames 5", "move 300,200", "down", "frames 3", "up", "frames 2", "frames 40", "press next", "frames 5", "move 300,200", "down", "move 200,200", "frames 2", "up", "frames 40"]],
  ["loop", { loop: true }, ["press next", "frames 3", "press dot1", "frames 4", "frames 40", "press previous", "frames 5", "frames 40", "press dot2", "frames 4", "frames 40", "press dot5", "frames 4", "frames 40"]],
  ["loop, in a hurry", { loop: true }, ["press next", "frames 3", "press next", "frames 3", "press next", "press next", "press next", "frames 3", "frames 40", "press previous", "frames 3", "press previous", "press previous", "press previous", "frames 4", "frames 40"]],
  ["loop of three", { loop: true, slides: 3 }, ["press next", "frames 3", "press next", "frames 3", "press next", "frames 3", "press next", "frames 40", "frames 40", "move 430,200", "down", "move 330,200", "frames 2", "move 230,200", "frames 2", "move 130,200", "frames 2", "move 30,200", "frames 2", "move -70,200", "frames 2", "move -170,200", "frames 2", "up", "frames 40", "press next", "frames 5", "move 300,200", "down", "up", "frames 40"]],
  ["loop of two", { loop: true, slides: 2 }, ["press next", "frames 40", "press next", "frames 4", "frames 40", "press previous", "frames 4", "frames 40"]],
  ["loop, three in view", { loop: true, view: 3, slides: 6 }, ["press previous", "frames 4", "frames 40", "press next", "press next", "frames 4", "frames 40", "room 100", "frames 2", "press next", "frames 4", "frames 40", "room 300", "frames 2", "press next", "frames 40"]],
  ["loop, centered", { loop: true, view: 1.5, align: "center", slides: 8 }, ["press 160,200", "frames 4", "frames 40", "press 440,200", "frames 4", "frames 40"]],
  ["loop with the wheel", { loop: true }, ["move 300,200", "roll -250,0", "roll -250,0", "roll 250,0", "roll 250,0", "roll 250,0", "roll 250,0", "roll 250,0"]],
  ["at the end", { view: 1.5, align: "end" }, ["press next", "frames 4", "frames 40", "press previous", "frames 40"]],
  ["three to a page", { view: 3, slidesPerPage: 3, slides: 7, align: "center" }, ["press next", "frames 40", "press next", "frames 40"]],
  ["as many as fit", { slidesPerPage: "auto", slides: 7, widths: [100, 80, 120, 200, 90, 160, 120] }, ["press next", "frames 40", "press next", "frames 40", "press next", "frames 40"]],
  ["vertical", { vertical: true, view: 2 }, ["press next", "frames 4", "frames 40", "key ArrowDown", "press 300,150", "key ArrowDown", "frames 40", "key ArrowUp", "key ArrowRight", "frames 40", "move 300,280", "down", "move 300,200", "frames 2", "up", "frames 40", "roll 0,80", "key End", "frames 40"]],
  ["right to left", { rtl: true }, ["press next", "frames 4", "frames 40", "press 300,200", "key ArrowLeft", "frames 40", "key ArrowRight", "frames 40", "move 300,200", "down", "move 400,200", "frames 2", "up", "frames 4", "frames 40", "press dot1", "frames 40", "key ArrowLeft", "frames 40"]],
  ["wheel", {}, ["move 300,200", "roll 100,0", "roll 200,0", "roll 0,200", "roll -400,0", "roll -100,0"]],
  ["keys", {}, ["press 300,200", "key ArrowRight", "key ArrowRight", "frames 40", "key ArrowLeft", "frames 40", "key End", "frames 40", "key ArrowRight", "frames 5", "key Home", "frames 5", "frames 40", "hold Shift", "key ArrowRight", "release Shift"]],
  ["dots", {}, ["press dot3", "frames 5", "frames 40", "key ArrowRight", "frames 40", "key ArrowDown", "frames 40", "key ArrowRight", "frames 40", "key ArrowUp", "frames 40", "key Home", "frames 40", "hold Shift", "key ArrowRight", "release Shift", "press dot2", "press dot2", "frames 40", "press next", "key Tab", "key Shift+Tab", "page 1", "frames 40", "key Tab", "press dot5", "page 2", "frames 40", "key Enter", "frames 40", "page 2", "frames 40", "key Shift+Tab", "key Enter", "frames 40"]],
  ["links", { links: true }, ["press link1", "key Tab", "frames 2", "key Shift+Tab", "key ArrowRight", "frames 5", "frames 40", "key Tab", "key Enter", "key Shift+Tab", "key Tab", "move link2", "down", "move 80,200", "frames 2", "up", "frames 40", "press link2", "activate link2"]],
  ["Tab with slides half out", { links: true, view: 2.5 }, ["press before", "key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "key Enter", "frames 40", "key Shift+Tab", "key Shift+Tab"]],
  ["not draggable", { drag: false, view: 1.5 }, ["move 300,200", "down", "move 200,200", "frames 2", "up", "roll 200,0", "move 440,200", "down", "move 440,350", "up", "frames 10", "press 440,200", "frames 40", "key ArrowRight", "frames 40"]],
  ["playing", { playing: true }, ["move 20,300", "frames 100", "frames 60", "move 300,200", "frames 100", "move 20,300", "frames 60", "frames 60", "press toggle", "frames 150", "press toggle", "move 20,300", "frames 100", "frames 60", "page 5", "frames 100", "frames 60"]],
  ["playing, then the keyboard comes", { playing: true, page: 5 }, ["press next", "press before", "frames 100", "frames 60", "key Tab", "frames 100", "frames 60"]],
  ["playing, then a page is chosen", { playing: true }, ["press next", "frames 40", "play it", "press dot2", "play it", "move 300,200", "down", "move 200,200", "frames 2", "up", "frames 40", "play it", "move 300,200", "down", "move 290,200", "move 20,300", "frames 150", "up", "frames 40"]],
  ["playing, then slides go", { playing: true, page: 5 }, ["move 20,300", "frames 80", "names 1,2,3,4", "frames 100"]],
  ["playing out of sight", { playing: true }, ["frames 100", "away it", "frames 100", "return it", "frames 10", "frames 60"]],
  ["starts past the last", { page: 9 }, ["press previous", "frames 40"]],
  ["slides go under a press", { page: 5 }, ["move 300,200", "down", "names 1,2,3", "frames 2", "up", "frames 40"]],
  ["pages of two in a loop, slides go", { loop: true, view: 2, slidesPerPage: 2, slides: 9 }, ["press previous", "frames 40", "press previous", "frames 4", "frames 40", "names 2,3,4,5,6,7,8,9", "frames 2", "press next", "frames 4", "frames 40"]],
  ["slides change in a loop", { loop: true }, ["press previous", "frames 4", "names 2,3,4,5,6", "frames 4", "frames 40", "press next", "frames 40"]],
  ["it changes size", { page: 3 }, ["room 200", "frames 2", "press next", "frames 4", "room 250", "frames 4", "frames 40", "move 300,200", "down", "room 300", "frames 2", "up", "frames 40"]],
  ["heights", { heights: [100, 180, 60, 120, 90], view: 2 }, ["press next", "frames 40", "press dot4", "frames 40"]],
  ["with less motion", { reduces: true }, ["press next", "frames 1", "move 300,200", "roll 200,0"]],
]

export default { cases, style, words, within: 3 }
