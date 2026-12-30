import { createLasso, definePrimitive } from "@ui-sdk/core"
import { createParts, usePart } from "@ui-sdk/react/primitive"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

const places = { a: [20, 20], b: [100, 20], c: [20, 100], d: [100, 100] }
const board = definePrimitive({
  name: "board",
  options: {},
  state: () => ({ selected: ["d"], draft: null }),
  api: (context) => {
    const { store } = context
    const lasso = createLasso(context, {
      slot: "card",
      draft: "draft",
      selected: () => store.get().selected,
      selectable: (key) => key !== "c",
      set(selected, { reason }) {
        store.set({ selected })
        report(`${selected.join(" ") || "-"} ${reason}`)
        return true
      },
    })
    return { lasso }
  },
  slots: (slot) => ({
    root: slot({ on: { pointerdown: (event, { el, api }) => event.target === el && api.lasso.pointerdown(event, el) } }),
    card: slot({
      props: { value: "string" },
      key: "value",
      attrs: (state, { props, api }) => ({ "data-touched": api.lasso.touches(state, props.value) ? "" : undefined }),
    }),
    lasso: slot({ attrs: (state, { api }) => ({ style: api.lasso.style(state) }) }),
  }),
})
const { Root } = createParts(board, { root: "div" })
const Card = ({ value }) => usePart(board, "card", { value }, { "data-part": value, style: { position: "absolute", left: places[value][0], top: places[value][1], width: 40, height: 40 } }, "div")
const Box = () => usePart(board, "lasso", {}, { "data-box": "" }, "div")

function Page() {
  return (
    <>
      <Root data-part="board">
        {Object.keys(places).map((value) => <Card key={value} value={value} />)}
        <Box />
      </Root>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const { left, top, width, height, display } = document.querySelector("[data-box]").style
  return {
    focus: partOf(document.activeElement),
    box: display === "none" ? "-" : rounded([left, top, width, height].map(parseFloat)),
    touched: [...document.querySelectorAll("[data-touched]")].map(partOf).join(" ") || "-",
    events: takeReports(),
    said: takeSaid(),
  }
}

show(Page)
