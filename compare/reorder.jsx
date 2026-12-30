import { createChange, createReorder, definePrimitive, reorderMessage } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { flushSync } from "react-dom"
import { frames, holdFrames } from "./frames.jsx"
import { partOf, report, show, takeReports } from "./page.jsx"

const names = { ant: "Ant", bee: "Bee", cat: "Cat", dog: "Dog", eel: "Eel", fox: "Fox", gnu: "Gnu" }
let said = "-"
let byCode

const sortable = definePrimitive({
  name: "sortable",
  options: { value: "list", onValueChange: "callback", scroll: "boolean", orientation: "string", group: "list", fixed: "list" },
  state: (options) => ({ value: options.value, moving: null }),
  sync: (options) => ({ value: options.value }),
  api: (context) => {
    const change = createChange(context)
    const reorder = createReorder(context, {
      slot: "item", key: "value", draft: "moving", preview: true, createAutoScroll: context.options().scroll ? undefined : false,
      orientation: () => context.options().orientation,
      set: (value, details) => change("value", value, details),
      disabled: ({ key }) => (context.options().fixed ?? []).includes(key),
      group: (key) => ((context.options().group ?? []).includes(key) ? context.options().group : [key]),
      label: (key) => names[key],
      message: (message) => (said = reorderMessage(message)),
    })
    byCode = reorder
    return { reorder }
  },
  slots: (slot) => ({
    root: slot({ state: (state, { api }) => ({ order: api.reorder.order(state) }), attrs: () => ({ role: "listbox" }) }),
    item: slot({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "option",
        tabindex: "0",
        "data-moving": part.api.reorder.moving(state, part.key) ? "" : undefined,
        "data-dragging": part.api.reorder.dragging(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { api, key }) => {
          if (!api.reorder.keydown(event, key) && /^[a-z]$/.test(event.key)) report(`typed ${event.key}`)
        },
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
      bind: (el, part) => part.api.reorder.bind(el, part),
    }),
  }),
})

const { Root, Item } = createParts(sortable, { root: "div", item: "div" })
let shown = []

function Page({ order: start, orientation, group, fixed, refuse, scroll }) {
  if (scroll) holdFrames()
  const [value, setValue] = useState(start)
  window.steps = {
    frames,
    remove: (key) => flushSync(() => setValue(value.filter((other) => other !== key))),
    lift: (key) => void byCode.grab(key),
    to: (index) => byCode.moveTo(Number(index)),
    drop: () => byCode.drop(),
    cancel: () => byCode.cancel(),
    send: (place) => void byCode.move(place.split(",")[0], Number(place.split(",")[1])),
  }
  return (
    <>
      <button data-part="before" />
      <Root
        value={value} orientation={orientation} group={group} fixed={fixed} data-run={orientation} scroll={scroll} data-scroll={scroll ? "" : undefined}
        onValueChange={(next, details) => {
          report(`order ${next.join("+")} ${details.reason}`)
          if (refuse) details.cancel()
          else setValue(next)
        }}
      >
        {({ order }) => {
          shown = order
          return order.map((key) => (
            <Item key={key} value={key} data-part={key} onClick={() => report(`click ${key}`)}>{names[key]}</Item>
          ))
        }}
      </Root>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const moving = [...document.querySelectorAll("[data-moving]")].map((item) => item.dataset.part)
  const copy = moving.length > 0 && document.querySelector("[data-drag-preview]")?.getBoundingClientRect()
  const seen = {
    order: shown.join("+"),
    moving: moving.join("+") || "-",
    copy: copy ? [copy.x, copy.y].map(Math.round).join(",") : "-",
    focus: partOf(document.activeElement),
    said,
    events: takeReports(),
  }
  said = "-"
  const list = document.querySelector("[data-scroll]")
  if (list) seen.offset = Math.round(list.scrollTop)
  return seen
}

show(Page)
