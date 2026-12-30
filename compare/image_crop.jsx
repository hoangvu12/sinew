import { cropImage } from "./ui-sdk/packages/core/src/foundation/image/crop"
import { show } from "./page"

const letters = "abcdefghijkl"
const colorOf = (at) => [(at % 4) * 80, Math.floor(at / 4) * 120, 255 - at * 20]
let seen = "-"

show(() => null)
window.snapshot = () => [seen]

function photo() {
  const canvas = new OffscreenCanvas(40, 30)
  const context = canvas.getContext("2d")
  for (let at = 0; at < 12; at++) {
    context.fillStyle = `rgb(${colorOf(at).join(" ")})`
    context.fillRect((at % 4) * 10, Math.floor(at / 4) * 10, 10, 10)
  }
  return canvas
}

function letterAt({ data, width }, x, y) {
  const at = (Math.floor(y) * width + Math.floor(x)) * 4
  if (data[at + 3] < 128) return "."
  const far = (letter) => Math.hypot(...colorOf(letter).map((value, channel) => value - data[at + channel]))
  return letters[[...letters].map((_, letter) => letter).sort((a, b) => far(a) - far(b))[0]]
}

window.steps = {
  async crop(rest) {
    const words = rest.split(" ")
    const [x, y, width, height] = words[0].split(",").map(Number)
    const sizeOf = (name) => Number(words.find((word) => word.startsWith(name))?.slice(name.length)) || undefined
    const crop = { x, y, width, height, rotation: sizeOf("turn") ?? 0, flipX: words.includes("flipX"), flipY: words.includes("flipY") }
    const file = await cropImage(photo(), crop, { width: sizeOf("wide"), height: sizeOf("high"), shape: words.includes("circle") ? "circle" : "rectangle" })
    const cut = await createImageBitmap(file)
    const context = new OffscreenCanvas(cut.width, cut.height).getContext("2d")
    context.drawImage(cut, 0, 0)
    const pixels = context.getImageData(0, 0, cut.width, cut.height)
    const rows = Array.from({ length: height / 5 }, (_, row) =>
      Array.from({ length: width / 5 }, (_, column) => letterAt(pixels, ((column + 0.5) * cut.width * 5) / width, ((row + 0.5) * cut.height * 5) / height)).join("")
    )
    seen = `${cut.width}x${cut.height} ${rows.join(" ")}`
  },
}
