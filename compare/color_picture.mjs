import { channelGradient, channelOf, colorIn, describeColor, hueSpectrum } from "./ui-sdk/packages/core/src/components/color-picker/color-picker-channels"
import { parseColor } from "./ui-sdk/packages/core/src/foundation/color/color"

export default {
  table: {
    name: {
      answer: (text) => describeColor(parseColor(text)),
      rows: [["#222"], ["#140000"], ["#e0115f"], ["gold"], ["teal"], ["magenta"]],
    },
    track: {
      answer: (text, space, channel) => channelGradient(colorIn(text, space), channelOf(space, channel), "").slice(18, -1),
      rows: [["#33669980", "oklch", "chroma", "5"]],
    },
    hues: {
      answer: (space) => hueSpectrum(space, channelOf(space, "hue"), "").slice(18, -1),
      rows: [["hsv"], ["hsl"], ["oklch"]],
    },
  },
}
