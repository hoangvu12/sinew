import { build } from "esbuild"
import { chromium } from "playwright"
import { existsSync } from "node:fs"
import { readdir, writeFile } from "node:fs/promises"

const typingLimit = 500
const pagesAtOnce = 32

const isWalks = (word) => /^\d+$/.test(word)
const walks = Number(process.argv.slice(2).find(isWalks) ?? 0)
const named = process.argv.slice(2).filter((word) => !isWalks(word))
const files = (await readdir(".")).filter((file) => file.endsWith(".mjs") && file !== "record.mjs")
const names = named.length ? named : files.map((file) => file.slice(0, -4)).sort()

async function bundled(entry, options) {
  const { outputFiles } = await build({ entryPoints: [entry], bundle: true, write: false, define: { "process.env.NODE_ENV": '"production"' }, ...options })
  return outputFiles[0].text
}

async function pointOf(page, target) {
  if (/^-?\d/.test(target)) return target.split(",").map(Number)
  const box = await page.locator(`[data-part="${target}"]`).boundingBox({ timeout: 500 }).catch(() => null)
  return box && [box.x + Math.min(10, box.width / 2), box.y + box.height / 2]
}

function switchWindow(isActive) {
  document.hasFocus = () => isActive
  const active = document.activeElement
  const types = isActive ? ["focus", "focusin"] : ["blur", "focusout"]
  if (isActive) window.dispatchEvent(new FocusEvent("focus"))
  if (active !== document.body) types.forEach((type) => active.dispatchEvent(new FocusEvent(type, { bubbles: type.length > 5 })))
  if (!isActive) window.dispatchEvent(new FocusEvent("blur"))
}

const words = {
  key: (page, name) => page.keyboard.press(name),
  type: (page, text) => page.keyboard.type(text),
  hold: (page, name) => page.keyboard.down(name),
  release: (page, name) => page.keyboard.up(name),
  wait: (page, ms) => page.waitForTimeout(Number(ms)),
  down: (page, button) => page.mouse.down({ button: button || "left" }),
  up: (page, button) => page.mouse.up({ button: button || "left" }),
  window: (page, state) => page.evaluate(switchWindow, state === "active"),
  activate: (page, target) => page.locator(`[data-part="${target}"]`).evaluate((part) => part.click()),
  jump: (page, target) => page.locator(`[data-part="${target}"]`).evaluate((part) => part.focus()),
  system: (page, colorScheme) => page.emulateMedia({ colorScheme }),
  async back(page, point) {
    await page.evaluate(switchWindow, true)
    await page.mouse.click(...point.replace("at ", "").split(",").map(Number))
  },
  resize(page, size) {
    const [width, height] = size.split("x").map(Number)
    return page.setViewportSize({ width, height })
  },
  async wheel(page, turns) {
    for (const turn of turns.split(" ")) await page.mouse.wheel(...`0,${turn}`.split(",").slice(-2).map(Number))
    await page.waitForTimeout(500)
  },
  async move(page, target) {
    const point = await pointOf(page, target)
    if (!point) return "skipped"
    await page.mouse.move(...point, { steps: 4 })
  },
  async sweep(page, points) {
    const [from, to] = points.split(" ").map((point) => point.split(",").map(Number))
    await page.mouse.move(...from)
    await page.mouse.down()
    await page.mouse.move(...to, { steps: 4 })
    await page.mouse.up()
  },
  async flick(page, target) {
    await page.mouse.move(...(await pointOf(page, target)), { steps: 4 })
    await page.mouse.up()
  },
  async press(page, target) {
    const point = await pointOf(page, target)
    if (!point) return "skipped"
    await page.mouse.click(...point)
  },
  async context(page, target) {
    const point = await pointOf(page, target)
    if (!point) return "skipped"
    await page.mouse.click(...point, { button: "right" })
  },
  async double(page, target) {
    const point = await pointOf(page, target)
    if (!point) return "skipped"
    await page.mouse.dblclick(...point)
  },
}

function play(page, step, words) {
  const [word] = step.split(" ", 1)
  const rest = step.slice(word.length + 1)
  if (words[word]) return words[word](page, rest)
  return page.evaluate(([word, rest]) => window.steps[word](rest), [word, rest])
}

const settle = (page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))))

async function recordCase(browser, { style, script, origin, words: own, within }, [name, settings, steps]) {
  const page = await browser.newPage({ viewport: { width: 640, height: 480 }, reducedMotion: "reduce" })
  if (origin) {
    await page.route(origin, (route) => route.fulfill({ contentType: "text/html", body: "" }))
    await page.goto(origin)
  }
  await page.setContent(`<html dir="${settings.rtl ? "rtl" : "ltr"}"><style>* { box-sizing: border-box; } body { margin: 0; font: 13px sans-serif; } ${style}</style><div id="app"></div>`)
  await page.addScriptTag({ content: script })
  await page.evaluate((settings) => window.start(settings), settings)
  await settle(page)
  const lines = [`case ${name}`]
  for (const [key, value] of Object.entries(settings)) lines.push(`set ${key} ${[].concat(value).join(",")}`)
  if (within) lines.push(`set within ${within}`)
  const now = () => page.evaluate(() => Math.round(performance.now()))
  let typedAt = -Infinity
  for (const step of steps) {
    if (/^(type|key Space)/.test(step)) {
      const pause = (await now()) - typedAt
      if (Math.abs(pause - typingLimit) < 60) await page.waitForTimeout(150)
      typedAt = await now()
    }
    const at = await now()
    if ((await play(page, step, { ...words, ...own })) === "skipped") continue
    await settle(page)
    const seen = await page.evaluate(() => window.snapshot())
    lines.push(`do ${at} ${step}`, `is ${Object.values(seen).join(" | ")}`)
  }
  await page.close()
  return lines.join("\n")
}

async function recordCases(browser, name, component) {
  const script = await bundled(`${name}.jsx`, { format: "iife", jsx: "automatic" })
  const cases = [...component.cases, ...Array.from({ length: component.walk ? walks : 0 }, (_, at) => component.walk(at + 1))]
  const texts = []
  const waiting = [...cases.entries()]
  const work = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) texts[next[0]] = await recordCase(browser, { ...component, script }, next[1])
  }
  await Promise.all(Array.from({ length: pagesAtOnce }, work))
  return texts
}

const recordTable = (table) =>
  Object.entries(table).flatMap(([question, { answer, rows }]) => rows.map((row) => `${[question, ...row].join(" | ")} => ${answer(...row)}`))

let browser
for (const name of names) {
  const module = await bundled(`${name}.mjs`, { format: "esm", platform: "node" })
  const { default: component } = await import(`data:text/javascript;base64,${Buffer.from(module).toString("base64")}`)
  const isTable = !existsSync(`${name}.jsx`)
  if (!isTable) browser ??= await chromium.launch()
  const texts = isTable ? recordTable(component.table) : await recordCases(browser, name, component)
  await writeFile(`${name}.txt`, texts.join("\n") + "\n")
  console.log(`${name}: ${texts.length} ${isTable ? "rows" : "cases"}`)
}
await browser?.close()
