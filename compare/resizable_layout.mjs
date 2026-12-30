import { constraintsOf, fitLayout, resizeAt } from "./ui-sdk/packages/core/src/components/resizable/resizable-layout"

const limitsOf = (panels) =>
  panels.split(";").map((panel) => {
    const given = Object.fromEntries(panel.split(" ").slice(1).map((word) => word.split("=").map((side) => (Number.isNaN(Number(side)) ? side : Number(side)))))
    return constraintsOf({ minSize: given.min, maxSize: given.max, collapsible: "folds" in given, collapsedSize: given.folds }, 100)
  })

const numbers = (text) => text.split("+").map(Number)
const written = (layout) => layout.map((size) => Math.round(size * 100) / 100).join("+")

export default {
  table: {
    move: {
      answer: (panels, layout, handle, by, threshold, locked) => {
        const off = locked === "-" ? [] : [...Array(Number(locked)).fill(false), true]
        return written(resizeAt(numbers(layout), limitsOf(panels), Number(handle), Number(by), Number(threshold), off))
      },
      rows: [
        ["a;b min=10;c", "30+30+40", "0", "50", "0.5", "1"],
        ["a;b min=10;c", "30+30+40", "1", "-50", "0.5", "0"],
        ["a max=63;b min=40 folds=0", "58+42", "0", "10", "1", "-"],
        ["a min=20 folds=5;b min=88", "5+95", "0", "1", "1", "-"],
        ["a min=20 folds=5;b", "5+95", "0", "1", "1", "-"],
      ],
    },
    fit: {
      answer: (panels, layout) => written(fitLayout(numbers(layout), limitsOf(panels))),
      rows: [
        ["a;b;c", "10+20+30"],
        ["a max=40;b min=50 max=50 folds=5", "40+5"],
        ["a min=20 folds=5;b max=60;c min=30 folds=5", "5+90+5"],
      ],
    },
  },
}
