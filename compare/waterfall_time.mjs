import { formatTime, spanPlacement, spanRange, tickTimes, waterfallTicks } from "./ui-sdk/packages/core/src/components/waterfall/waterfall-time"
import { visibleWaterfallRows } from "./ui-sdk/packages/core/src/components/waterfall/waterfall"

const numbers = (text) => text.split(" ").filter(Boolean).map(Number)
const spans = (text) => text.split(" ").filter(Boolean).map((one) => ({ start: Number(one.split("+")[0]), duration: Number(one.split("+")[1]) }))

export default {
  table: {
    range: {
      answer: (text, inside) => spanRange([{ ...spans(text)[0], children: spans(inside) }, ...spans(text).slice(1)]).join(" "),
      rows: [["10+50 20+100", "5+300"], ["10+-5", ""]],
    },
    place: {
      answer: (span, range) => {
        const { start, size } = spanPlacement(spans(span)[0], numbers(range))
        return `${start} ${size}`
      },
      rows: [["100+50", "0 300"], ["-20+50", "0 300"], ["400+50", "0 300"], ["10+-5", "0 300"], ["10+5", "7 7"]],
    },
    ticks: {
      answer: (range, max) => waterfallTicks(numbers(range), Number(max), "en").map(({ time, label, position }) => `${time}=${label}@${position}`).join(" "),
      rows: [["0 1200", "6"], ["0 1200", "3"], ["130 134", "6"], ["0 0.9", "5"], ["0 7300", "6"], ["1000 1100", "4"], ["0 400000", "6"], ["59000 61000", "4"], ["90 101", "1"]],
    },
    times: {
      answer: (range, max) => tickTimes(numbers(range), Number(max)).join(" "),
      rows: [["5 5", "6"], ["3 10", "0"], ["10 39", "1"]],
    },
    text: {
      answer: (time) => formatTime(Number(time), "en"),
      rows: [["0"], ["9.46"], ["62.5"], ["999.6"], ["1234"], ["61000"], ["3600000"], ["-1500"]],
    },
    rows: {
      answer: (expanded) =>
        visibleWaterfallRows([{ value: "a", label: "a", start: 0, duration: 1, children: [{ value: "b", label: "b", start: 0, duration: 1, children: [{ value: "c", label: "c", start: 0, duration: 1 }] }] }, { value: "d", label: "d", start: 0, duration: 1 }], expanded.split(" "))
          .map(({ item, parent, level, index }) => `${index}:${item.value}:${level}:${parent ?? "-"}`)
          .join(" "),
      rows: [["a"], ["b"], ["a b"]],
    },
  },
}
