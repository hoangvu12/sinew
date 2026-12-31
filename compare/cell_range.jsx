import { byCell, byCellRange, createCellRange, createGridFocus, definePrimitive, selects } from "@ui-sdk/core"
import { createParts, usePart } from "@ui-sdk/react/primitive"
import { frames, holdFrames } from "./frames.jsx"
import { partOf, report, show, takeReports, takeSaid } from "./page.jsx"

holdFrames()

let cells = 4
const cellAt = ({ row, col }) => document.querySelector(`[data-part="cell:${row}:${col}"]`)
const sheet = definePrimitive({
  name: "sheet",
  options: {},
  state: () => ({ active: null, range: null }),
  api: (context) => {
    const size = { rows: () => cells, cols: () => cells }
    const grid = createGridFocus(context, { key: "active", ...size })
    const range = createCellRange(context, {
      key: "range",
      grid,
      ...size,
      reveal: (cell) => cellAt(cell).scrollIntoView({ block: "nearest", inline: "nearest" }),
      set(range, { reason }) {
        context.store.set({ range })
        report(reason)
        return true
      },
    })
    window.steps = { frames, range: (what) => ({ all: () => range.selectAll(), rows: () => range.selectRows(1, 2), columns: () => range.selectColumns(2, 3) })[what]() }
    return { grid, range }
  },
  slots: (slot) => ({
    root: slot({ attrs: () => ({ role: "grid" }) }),
    cell: slot({
      props: { row: "number", col: "number" },
      selects: selects({ active: byCell, range: byCellRange }),
      attrs: (state, { props, api }) => ({ role: "gridcell", tabindex: api.grid.tabIndex(state, props), ...api.range.cellAttrs(state, props) }),
      on: {
        keydown: (event, { api }) => api.range.keydown(event),
        pointerdown: (event, { api, props }) => api.range.pointerdown(event, props),
      },
      bind: (el, { api, props }) => api.range.bind(el, props),
    }),
  }),
})
const { Root } = createParts(sheet, { root: "div" })
const Cell = ({ row, col, ...rest }) => usePart(sheet, "cell", { id: `${row}:${col}`, row, col }, rest, "div")

function Page({ scrolls }) {
  cells = scrolls ? 12 : 4
  const rows = Array.from({ length: cells }, (_, at) => at)
  return (
    <Root data-scrolls={scrolls && ""}>
      {rows.map((row) => (
        <div role="row" key={row}>
          {rows.map((col) => <Cell key={col} row={row} col={col} data-part={`cell:${row}:${col}`} />)}
        </div>
      ))}
    </Root>
  )
}

const sides = (cell) => `${cell.dataset.part.slice(5)}${(cell.dataset.rangeEdge ?? "").split(" ").map((side) => side.slice(0, 1)).join("")}`

window.snapshot = () => ({
  scrolled: `${Math.round(document.querySelector("[role=grid]").scrollLeft)},${Math.round(document.querySelector("[role=grid]").scrollTop)}`,
  focus: partOf(document.activeElement),
  selected: [...document.querySelectorAll("[data-selected]")].map(sides).join(" ") || "-",
  events: takeReports(),
  said: takeSaid(),
})

show(Page)
