import { useState } from "react"
import { byCell, createGridFocus, definePrimitive, selects } from "@ui-sdk/core"
import { createParts, usePart } from "@ui-sdk/react/primitive"
import { partOf, report, show, takeReports } from "./page.jsx"

const bare = { position: "absolute", padding: 0, border: 0, width: 20, height: 20 }
const taken = ["0:0", "0:2", "0:3", "3:5"]

const seatMap = definePrimitive({
  name: "seat-map",
  options: { rows: "number", page: "number", reveal: "value" },
  state: () => ({ active: null }),
  api: (context) => ({
    grid: createGridFocus(context, {
      key: "active",
      rows: () => context.options().rows,
      cols: () => 6,
      pageSize: () => context.options().page,
      disabled: ({ row, col }) => taken.includes(`${row}:${col}`),
      reveal: ({ row }) => context.options().reveal(row),
      onMove: (cell, { reason, shift }) => report(`to ${cell.row}:${cell.col} ${reason}${shift ? " shift" : ""}`),
    }),
  }),
  slots: (slot) => ({
    root: slot({ attrs: () => ({ role: "grid" }) }),
    seat: slot({
      props: { row: "number", col: "number" },
      selects: selects({ active: byCell }),
      attrs: (state, { props, api }) => ({ role: "gridcell", tabindex: api.grid.tabIndex(state, props) }),
      on: {
        keydown: (event, { api }) => api.grid.keydown(event),
        pointerdown: (event, { api, props }) => api.grid.focus(props, { reason: "item-press", event }),
      },
      bind: (el, { api, props }) => api.grid.bind(el, props),
    }),
  }),
})
const { Root } = createParts(seatMap, { root: "div" })
const Seat = ({ row, col, ...rest }) => usePart(seatMap, "seat", { id: `${row}:${col}`, row, col }, rest, "div")

function Page({ rows = 4, shown = rows, page = 10 }) {
  const [top, setTop] = useState(0)
  const reveal = (row) => setTop((held) => (row < held ? row : row >= held + shown ? row - shown + 1 : held))
  return (
    <>
      <button data-part="before" style={{ ...bare, left: 0, top: 0 }} />
      <Root rows={rows} page={page} reveal={reveal}>
        {Array.from({ length: shown }, (_, at) => top + at).map((row) => (
          <div role="row" key={row}>
            {[0, 1, 2, 3, 4, 5].map((col) => {
              const name = `${row}:${col}`
              return taken.includes(name) ? <div role="gridcell" key={col} data-part={`seat:${name}`} /> : <Seat key={col} row={row} col={col} data-part={`seat:${name}`} />
            })}
          </div>
        ))}
      </Root>
      <button data-part="after" style={{ ...bare, left: 620, top: 460 }} />
    </>
  )
}

window.snapshot = () => ({ focus: partOf(document.activeElement) + (document.activeElement.dataset.part && document.activeElement.matches(":focus-visible") ? " ring" : ""), events: takeReports() })

show(Page)
