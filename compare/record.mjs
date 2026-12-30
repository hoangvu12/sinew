import { build } from "esbuild"
import { chromium } from "playwright"
import { writeFile } from "node:fs/promises"

const components = ["select"]
const walks = Number(process.argv[2] ?? 0)
const style = `
  * { box-sizing: border-box; }
  body { margin: 0; font: 13px sans-serif; }
  #trigger { position: absolute; padding: 0; border: 0; }
  [role=listbox] { margin: 0; padding: 4px; border: 0; width: max(120px, var(--anchor-width)); max-height: var(--available-height); overflow-y: auto; white-space: nowrap; outline: 0; }
  [role=option] { width: 100%; overflow: hidden; }
`

const selectorOf = (target) => (target === "trigger" ? "#trigger" : `[data-item="${target.slice(5)}"]`)

async function pointOf(page, target) {
  if (/^-?\d/.test(target)) return target.split(",").map(Number)
  const box = await page.locator(selectorOf(target)).boundingBox()
  return box && [box.x + 10, box.y + box.height / 2]
}

function switchWindow(isActive) {
  document.hasFocus = () => isActive
  const active = document.activeElement
  const types = isActive ? ["focus", "focusin"] : ["blur", "focusout"]
  if (isActive) window.dispatchEvent(new FocusEvent("focus"))
  if (active !== document.body) types.forEach((type) => active.dispatchEvent(new FocusEvent(type, { bubbles: type.length > 5 })))
  if (!isActive) window.dispatchEvent(new FocusEvent("blur"))
}

async function play(page, step) {
  const at = step.indexOf(" ")
  const [verb, rest] = at < 0 ? [step, ""] : [step.slice(0, at), step.slice(at + 1)]
  if (verb === "key") return page.keyboard.press(rest)
  if (verb === "type") return page.keyboard.press(rest)
  if (verb === "wait") return page.waitForTimeout(Number(rest))
  if (verb === "resize") {
    const [width, height] = rest.split("x").map(Number)
    return page.setViewportSize({ width, height })
  }
  if (verb === "window") return page.evaluate(switchWindow, rest === "active")
  if (verb === "back") {
    await page.evaluate(switchWindow, true)
    return page.mouse.click(...rest.slice(3).split(",").map(Number))
  }
  if (verb === "disable") return page.evaluate((value) => window.disable(value), rest)
  if (verb === "remove") return page.evaluate((value) => window.remove(value), rest)
  if (verb === "activate") return page.locator(selectorOf(rest)).evaluate((part) => part.click())
  if (verb === "wheel") {
    for (const turn of rest.split(" ")) await page.mouse.wheel(0, Number(turn))
    return page.waitForTimeout(500)
  }
  if (verb === "down") return page.mouse.down()
  if (verb === "up") return page.mouse.up()
  const point = await pointOf(page, rest)
  if (!point) return "skipped"
  await page.mouse.move(...point, { steps: verb === "move" ? 4 : 1 })
  if (verb === "press") {
    await page.mouse.down()
    await page.mouse.up()
  }
}

const typingLimit = 500

const settle = (page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))))

const browser = await chromium.launch()
for (const name of components) {
  const { default: component } = await import(`./${name}.mjs`)
  const bundle = await build({
    entryPoints: [`${name}.jsx`], bundle: true, write: false, format: "iife", jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  })
  const record = async (one) => {
    const page = await browser.newPage({ viewport: { width: 640, height: 480 }, reducedMotion: "reduce" })
    await page.setContent(`<html dir="${one.options.rtl ? "rtl" : "ltr"}"><style>${style}</style><div id="app"></div>`)
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    const { trigger, refuse, ...options } = one.options
    await page.evaluate((props) => window.start(props), { options, trigger, refuse, items: one.items })
    await settle(page)
    const lines = [`case ${one.name}`]
    for (const [key, value] of Object.entries(one.options)) lines.push(`set ${key} ${[].concat(value).join(",")}`)
    const now = () => page.evaluate(() => Math.round(performance.now()))
    let typedAt = -Infinity
    for (const step of one.steps) {
      if (/^(type|key Space)/.test(step)) {
        const pause = (await now()) - typedAt
        if (Math.abs(pause - typingLimit) < 60) await page.waitForTimeout(150)
        typedAt = await now()
      }
      const at = await now()
      if ((await play(page, step)) === "skipped") continue
      await settle(page)
      const seen = await page.evaluate(() => window.snapshot())
      lines.push(`do ${at} ${step}`, `is ${Object.values(seen).join(" | ")}`)
    }
    await page.close()
    return lines.join("\n")
  }
  const texts = []
  const cases = [...component.cases, ...Array.from({ length: walks }, (_, at) => component.walk(at + 1))]
  const waiting = cases.map((one, at) => [one, at])
  const work = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) texts[next[1]] = await record(next[0])
  }
  await Promise.all(Array.from({ length: 32 }, work))
  await writeFile(`${name}.txt`, texts.join("\n") + "\n")
  console.log(`${name}: ${cases.length} cases`)
}
await browser.close()
