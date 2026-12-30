import { createArea, createChange, definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { flushSync } from "react-dom"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const shown = ({ x, y }) => `${Math.round(x * 100) / 100},${Math.round(y * 100) / 100}`
let area
let axes

const pad = definePrimitive({
  name: "pad",
  options: { locked: "boolean" },
  state: () => ({ value: axes.value, locked: false }),
  sync: (options) => ({ locked: !!options.locked }),
  api: (context) => {
    const change = createChange(context)
    area = createArea(context, {
      value: (state) => state.value,
      set: (value, details) => (report(`value ${shown(value)} ${details.reason}`), change("value", value, details)),
      x: () => axes.x,
      y: () => axes.y,
      onCommit: (value, { reason }) => report(`commit ${shown(value)} ${reason}`),
      disabled: () => context.store.get().locked,
    })
    return { area }
  },
  slots: (slot) => ({
    root: slot({}),
    surface: slot({ on: { pointerdown: (event, { el, api }) => api.area.pointerdown(event, el) } }),
    thumb: slot({
      attrs: (state, { api }) => ({ ...api.area.thumbAttrs(state), style: api.area.thumbStyle(state) }),
      on: { keydown: (event, { api }) => api.area.keydown(event) },
    }),
  }),
})
const parts = createParts(pad, { root: "div", surface: "div", thumb: "div" })

const axisOf = (words) => words && { min: Number(words[0]), max: Number(words[1]), step: Number(words[2]), label: words[3] }

function Page({ value, x, y, rtl }) {
  const [locked, setLocked] = useState(false)
  axes ??= { value: { x: value[0], y: value[1] }, x: axisOf(x), y: axisOf(y) }
  window.steps = {
    lock: (how) => flushSync(() => setLocked(how === "on")),
    set: (at) => area.set({ x: Number(at.split(",")[0]), y: Number(at.split(",")[1]) }),
  }
  return (
    <>
      <button data-part="before" />
      <parts.Root locked={locked}>
        <parts.Surface data-part="surface"><parts.Thumb data-part="thumb" /></parts.Surface>
      </parts.Root>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const thumb = document.querySelector("[data-part=thumb]")
  const box = thumb.getBoundingClientRect()
  return {
    thumb: rounded([box.x, box.y]),
    says: thumb.getAttribute("aria-valuetext"),
    focus: partOf(document.activeElement),
    events: takeReports(),
  }
}

show(Page)
