import { channelGradient, channelOf, colorIn, describeColor, hueSpectrum } from "./ui-sdk/packages/core/src/components/color-picker/color-picker-channels"
import { parseColor } from "./ui-sdk/packages/core/src/foundation/color/color"

export default {
  table: {
    name: {
      answer: (text) => describeColor(parseColor(text)),
      rows: [["black"], ["white"], ["#222"], ["#140000"], ["#00000000"], ["#ff000080"], ["#e0115f"], ["chocolate"], ["gold"], ["yellowgreen"], ["seagreen"], ["teal"], ["slategray"], ["blueviolet"], ["magenta"], ["hotpink"]],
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
