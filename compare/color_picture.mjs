import { areaGradient, channelGradient, channelOf, colorIn, describeColor, hueSpectrum } from "./ui-sdk/packages/core/src/components/color-picker/color-picker-channels"
import { parseColor } from "./ui-sdk/packages/core/src/foundation/color/color"

const colors = { "#000": "rgb(0 0 0)", "#fff": "rgb(255 255 255)", transparent: "rgb(0 0 0 / 0)" }
const drawn = (gradient) =>
  gradient?.replace(/linear-gradient\(to top, (.*)\), linear-gradient\(to right, (.*)\)$/, "up $1 across $2").replace(/#000|#fff|transparent/g, (name) => colors[name]) ?? "-"

export default {
  table: {
    name: {
      answer: (text) => describeColor(parseColor(text)),
      rows: [["black"], ["white"], ["gray"], ["#222"], ["#eee"], ["#00000000"], ["#ff000080"], ["pink"], ["red"], ["orange"], ["yellow"], ["lime"], ["seagreen"], ["cyan"], ["navy"], ["blueviolet"], ["magenta"], ["hotpink"], ["slategray"], ["#336699"]],
    },
    track: {
      answer: (text, space, channel) => channelGradient(colorIn(text, space), channelOf(space, channel), "").slice(18, -1),
      rows: [["#33669980", "hsv", "hue"], ["#33669980", "hsv", "alpha"], ["#33669980", "srgb", "red"], ["#33669980", "oklch", "chroma"]],
    },
    hues: {
      answer: (space) => hueSpectrum(space, channelOf(space, "hue"), "").slice(18, -1),
      rows: [["hsv"], ["hsl"], ["oklch"]],
    },
    area: {
      answer: (text, space, x, y) => drawn(areaGradient(colorIn(text, space), x, y, false)),
      rows: [["#336699", "hsv", "saturation", "brightness"], ["#336699", "hsl", "saturation", "lightness"], ["#336699", "hsv", "hue", "brightness"], ["#336699", "oklch", "chroma", "lightness"]],
    },
  },
}
