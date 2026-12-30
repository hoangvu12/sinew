import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server.edge"
import { Meter, MeterValue } from "@ui-sdk/react/meter"
import { Progress, ProgressValue } from "@ui-sdk/react/progress"

const formats = {
  percent: undefined,
  tenths: { style: "percent", maximumFractionDigits: 1 },
  gigabytes: { style: "unit", unit: "gigabyte" },
}

function answer(Part, Value, name, value, min, max, format, label) {
  const props = {
    value: value === "-" ? null : Number(value), min: Number(min), max: Number(max), format: formats[format], locale: "en",
    getValueLabel: label === "-" ? undefined : () => label,
  }
  const html = renderToStaticMarkup(createElement(Part, props, createElement(Value)))
  const read = (pattern) => html.match(pattern)?.[1] || "-"
  const status = name === "progress" ? `${read(/data-(indeterminate|progressing|complete)/)}, ` : ""
  return `${status}${read(/-value:([\d.]+)%/)}, ${read(/<span[^>]*>([^<]*)</)}, says ${read(/aria-valuetext="([^"]*)"/)}`
}

export default {
  table: {
    meter: {
      answer: (...row) => answer(Meter, MeterValue, "meter", ...row),
      rows: [
        ["1", "0", "3", "tenths", "-"],
        ["-5", "0", "10", "percent", "-"],
        ["12", "0", "8", "gigabytes", "-"],
        ["5", "5", "2", "percent", "-"],
        ["4", "5", "2", "percent", "-"],
        ["3", "0", "12", "percent", "3 of 12 files"],
      ],
    },
    progress: {
      answer: (...row) => answer(Progress, ProgressValue, "progress", ...row),
      rows: [
        ["-", "0", "100", "percent", "Starting"],
        ["30", "10", "50", "percent", "-"],
        ["50", "10", "50", "percent", "-"],
      ],
    },
  },
}
