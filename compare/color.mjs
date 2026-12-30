import { colorDistance, contrastRatio, convertColor, formatColor, isInGamut, mixColor, parseColor, toGamut } from "./ui-sdk/packages/core/src/foundation/color/color"

const written = (text) => (text ? formatColor(text) : "-")

export default {
  table: {
    read: {
      answer: (text) => written(parseColor(text)),
      rows: [
        ["#F80"], ["#ff880080"], ["#ff"], ["#ggg"], [" RebeccaPurple "], ["transparent"], ["nocolor"],
        ["rgb(300 0 50%)"], ["rgba(255, 136, 0, 0.5)"], ["rgb(1, 2, 3 / 50%)"], ["rgb(1 2 3 4)"], ["rgb(1 2 none / 20%)"], ["rgb(1, 2, none)"],
        ["hsl(-90 50% 40%)"], ["hsl(0.25turn 50 40)"], ["hsl(100grad 50% 40%)"], ["hsl(1rad 50% 40%)"], ["hsl(50% 50% 40%)"], ["hwb(90deg 10% 20%)"],
        ["lab(50% 50% -20)"], ["lch(50% 50% 90)"], ["oklab(0.5 50% -0.1)"], ["oklch(70% 50% 250 / 0.5)"], ["oklch(0.7, 0.1, 250)"], ["oklch(0.7 -1 250)"],
        ["color(display-p3 1 0.5 0)"], ["color(xyz 0.3 0.4 0.5)"], ["color(rec2020 1 0 0)"], ["rgb(1px 2 3)"],
      ],
    },
    write: {
      answer: (text, space, precision) => formatColor(parseColor(text), space, { precision: Number(precision) }),
      rows: [
        ["tomato", "hex", "5"], ["rgb(255 99 71 / 50%)", "hex", "5"], ["tomato", "hsl", "5"], ["tomato", "hwb", "5"], ["tomato", "lch", "5"], ["tomato", "oklch", "5"],
        ["tomato", "srgb-linear", "5"], ["tomato", "display-p3", "5"], ["tomato", "xyz-d50", "5"], ["seagreen", "hsl", "3"], ["blueviolet", "hsl", "5"], ["gray", "oklch", "5"], ["oklch(0.6 0 0)", "hsl", "5"], ["gray", "oklab", "5"], ["hsl(210 140% 30%)", "hsl", "5"], ["color(srgb -0.2 0.5 0.9)", "display-p3", "5"], ["#010203", "lab", "5"],
        ["oklch(0.7 0.3 150)", "hex", "5"], ["hsl(210 40% 30%)", "hex", "5"], ["hwb(200 60% 80%)", "hex", "5"], ["hwb(200 10% 20%)", "hex", "5"], ["lab(5 10 -10)", "srgb", "5"], ["color(display-p3 0.2 0.5 0.8)", "srgb", "5"],
      ],
    },
    square: { answer: (text) => convertColor(parseColor(text), "hsv").coords.map((value) => (value === null ? "none" : value.toFixed(2))).join(" "), rows: [["tomato"], ["black"]] },
    fit: { answer: (text, gamut) => `${isInGamut(parseColor(text), gamut)} ${formatColor(toGamut(parseColor(text), gamut))}`, rows: [["oklch(0.7 0.3 150)", "srgb"], ["oklch(0.7 0.3 150)", "p3"], ["oklch(0.6 0.23 29)", "srgb"], ["oklch(0.62796 0.25768 29.234)", "srgb"], ["oklch(1.2 0.1 29)", "srgb"], ["oklch(0 0.1 29)", "srgb"]] },
    mix: {
      answer: (first, second, amount, space, hue) => formatColor(mixColor(parseColor(first), parseColor(second), Number(amount), { space, hue })),
      rows: [
        ["red", "blue", "0.25", "oklab", "shorter"], ["#ff000080", "blue", "0.5", "srgb", "shorter"], ["transparent", "#ff000000", "0.5", "srgb", "shorter"], ["white", "blue", "0.5", "oklch", "shorter"], ["blue", "white", "0.5", "oklch", "shorter"],
        ["hsl(350 50% 50%)", "hsl(30 50% 50%)", "0.5", "hsl", "shorter"], ["hsl(30 50% 50%)", "hsl(350 50% 50%)", "0.5", "hsl", "shorter"], ["hsl(10 50% 50%)", "hsl(50 50% 50%)", "0.5", "hsl", "longer"],
        ["hsl(50 50% 50%)", "hsl(10 50% 50%)", "0.5", "hsl", "longer"], ["hsl(50 50% 50%)", "hsl(10 50% 50%)", "0.5", "hsl", "increasing"], ["hsl(10 50% 50%)", "hsl(50 50% 50%)", "0.5", "hsl", "decreasing"],
      ],
    },
    compare: { answer: (first, second) => `${colorDistance(parseColor(first), parseColor(second)).toFixed(4)} ${contrastRatio(parseColor(first), parseColor(second)).toFixed(3)}`, rows: [["tomato", "white"], ["white", "black"]] },
  },
}
