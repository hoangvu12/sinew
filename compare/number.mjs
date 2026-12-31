import {
  formatNumber, formatNumberRange, formatNumberToParts, fractionOf, isPartialNumber, parseNumber, scrubTo, stepBy, stepFromKey, stepValue, valueAt, wrap,
} from "./ui-sdk/packages/core/src/foundation/number/number"

const formats = {
  plain: {},
  whole: { maximumFractionDigits: 0 },
  exact: { maximumFractionDigits: 10 },
  cents: { minimumFractionDigits: 2 },
  loose: { useGrouping: false },
  percent: { style: "percent" },
  tenths: { style: "percent", maximumFractionDigits: 1 },
  dollars: { style: "currency", currency: "USD" },
  yen: { style: "currency", currency: "JPY" },
  kilos: { style: "unit", unit: "kilogram" },
}
const formatOf = (name) => (name === "german" ? ["de"] : name === "french" ? ["fr"] : name === "indian" ? ["en-IN"] : name === "arabic" ? ["ar-EG"] : name === "euros" ? ["de", { style: "currency", currency: "EUR" }] : name === "prozent" ? ["de", { style: "percent" }] : ["en", formats[name]])
const plain = (text) => text.replace(/[\u202f\u00a0]/g, " ")
const shown = (value) => (value === null || value === undefined ? "-" : String(value))
const rangeOf = (text) => {
  const [min, max, step, largeStep, smallStep] = text.split(" ").map((word) => (word === "-" ? undefined : Number(word)))
  return { min: min ?? -Infinity, max: max ?? Infinity, step, largeStep, smallStep }
}
const snap = { points: [25, 50, 56], threshold: 3 }

export default {
  table: {
    write: {
      answer: (value, format) => plain(formatNumber(Number(value), ...formatOf(format))),
      rows: [
        ["1234567.891", "plain"], ["999", "plain"], ["0.0004", "exact"], ["9.9996", "plain"],
        ["2.5", "whole"], ["1234", "loose"], ["0.256", "percent"], ["0.256", "tenths"], ["-1234.5", "dollars"], ["1234.5", "yen"], ["5", "kilos"],
        ["1234.5", "german"], ["1234567.5", "indian"], ["1234.5", "arabic"], ["-1234.5", "euros"], ["0.45", "prozent"],
      ],
    },
    parts: {
      answer: (value, format) => formatNumberToParts(Number(value), ...formatOf(format)).map((part) => part.value).join("·"),
      rows: [["-1234.5", "dollars"]],
    },
    range: {
      answer: (from, to, format) => plain(formatNumberRange(Number(from), Number(to), ...formatOf(format))),
      rows: [["5", "10", "plain"], ["5", "10", "kilos"], ["5", "10", "euros"], ["-5", "-2", "plain"], ["5", "5", "plain"]],
    },
    read: {
      answer: (text, format) => shown(parseNumber(text, ...formatOf(format))),
      rows: [
        ["1,234.5", "plain"], ["12,34", "plain"], ["1.2.3", "plain"], [".5", "plain"], ["-", "plain"], ["", "plain"], ["−7", "plain"], ["+7", "plain"],
        ["12a", "plain"], ["１２．５", "plain"], ["1 234", "plain"], ["$1,234.50", "dollars"], ["(1,234.50)", "dollars"], ["12.5%", "percent"], 
        ["5 kg", "kilos"], ["1.234,5", "german"], ["12,34,567", "indian"], ["١٬٢٣٤٫٥", "arabic"], ["-1.234,50 €", "euros"], ["1\u202f234,5", "french"],
      ],
    },
    typing: {
      answer: (text, format, negative) => String(isPartialNumber(text, ...formatOf(format).concat({}).slice(0, 2), { allowNegative: negative === "yes" })),
      rows: [["-", "plain", "yes"], ["-", "plain", "no"], ["1.", "plain", "yes"], ["$1,2", "dollars", "yes"], ["1,2345", "plain", "yes"], ["1..", "plain", "yes"]],
    },
    step: {
      answer: (value, steps, range) => shown(stepValue(Number(value), Number(steps), rangeOf(range))),
      rows: [["0.1", "2", "0 1 0.1"], ["1.5", "1", "- - 1"], ["1.5", "-1", "- - 1"], ["9", "1", "1 10 2"], ["0.3", "1", "0 1 0.1"], ["9.5", "3", "0 10 0"]],
    },
    key: {
      answer: (keys, value, range) => {
        const names = keys.split("+")
        const move = stepFromKey({ key: names.at(-1), shiftKey: names.includes("Shift"), altKey: names.includes("Alt") }, { dir: names.includes("rtl") ? "rtl" : "ltr" })
        return move ? shown(stepBy(Number(value), move, rangeOf(range))) : "-"
      },
      rows: [
        ["ArrowLeft", "3", "0 20 1"], ["rtl+ArrowLeft", "3", "0 20 1"], ["Shift+ArrowRight", "3", "0 20 1"], ["PageDown", "18", "0 20 2 5"],
        ["Alt+ArrowUp", "3", "0 20 1 5 0.1"], ["End", "3", "1 10 2"], ["End", "3", "0 9.5 0"], ["Home", "3", "1 10 2"],
      ],
    },
    snap: {
      answer: (value, how) => {
        const range = { min: 0, max: 100, step: 1, snap }
        if (["up", "down", "past"].includes(how)) return shown(stepBy(Number(value), { direction: how === "down" ? -1 : 1, size: "large" }, range, { snap: how !== "past" }))
        const { value: at, point } = scrubTo(Number(value), range, { snap: how !== "free", ease: how === "ease" })
        return `${shown(at)} ${shown(point)}`
      },
      rows: [["23.4", "drag"], ["23.4", "free"], ["23.5", "ease"], ["30.6", "drag"], ["13", "up"], ["13", "past"], ["47", "up"], ["55", "down"]],
    },
    place: {
      answer: (value, min, max, scale) => {
        const range = { min: Number(min), max: Number(max) }
        const fraction = fractionOf(Number(value), range, scale)
        return `${fraction.toFixed(3)} ${valueAt(fraction, range, scale).toFixed(3)}`
      },
      rows: [["200", "20", "20000", "log"], ["500", "0", "120", "linear"], ["5", "5", "5", "linear"]],
    },
    wrap: { answer: (value) => shown(wrap(Number(value), 0, 360)), rows: [["-15"], ["360"]] },
  },
}
