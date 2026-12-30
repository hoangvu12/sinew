import { useState } from "react"
import { createFocusRecovery, createRovingFocus, definePrimitive, spatialMove } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { partOf, show } from "./page.jsx"

const board = definePrimitive({
  name: "board",
  state: () => ({ focused: null }),
  api: (context) => {
    const roving = createRovingFocus(context, { slot: "card", key: "focused", move: spatialMove() })
    const recovery = createFocusRecovery({
      fallback: ({ props }) => (roving.items()[props.index] ?? roving.items().at(-1))?.el,
    })
    return { roving, recovery }
  },
  slots: (slot) => ({
    root: slot({}),
    card: slot({
      props: { value: "string", index: "number" },
      attrs: (state, part) => ({ tabindex: part.api.roving.tabIndex(state, part) }),
      on: { keydown: (event, { el, api }) => api.roving.keydown(event, el) },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.recovery.bind(el, part)]
        return () => cleanups.forEach((cleanup) => cleanup?.())
      },
    }),
  }),
})

const { Root, Card } = createParts(board, { root: "div", card: "div" })

function Page({ cards }) {
  const [names, setNames] = useState(cards.map((card) => card.split(":")))
  window.steps = { remove: (name) => setNames(names.filter(([held]) => held !== name)) }
  return (
    <>
      <button data-part="before" />
      <Root>
        {names.map(([name, x, y], index) => (
          <Card key={name} value={name} index={index} data-part={name} style={{ insetInlineStart: Number(x), top: Number(y) }}>
            <button data-part={`${name}:inside`} tabIndex={-1} />
          </Card>
        ))}
      </Root>
    </>
  )
}

window.snapshot = () => ({ focus: partOf(document.activeElement) })

show(Page)
