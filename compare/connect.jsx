import { connectMessage, createChange, createConnect, definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const ports = ["ant-out", "bee-in", "cat-in", "dog-in", "eel-in", "eel-out"]
let said = "-"
let byCode
let store

const flow = definePrimitive({
  name: "flow",
  options: { value: "list", onValueChange: "callback", radius: "number" },
  state: (options) => ({ value: options.value, drawing: null }),
  sync: (options) => ({ value: options.value }),
  api: (context) => {
    const change = createChange(context)
    const connect = createConnect(context, {
      slot: "port", draft: "drawing",
      canConnect: (from, to) => from.endsWith("out") && to.endsWith("in") && from.slice(0, 3) !== to.slice(0, 3),
      radius: () => context.options().radius,
      label: (key) => key[0].toUpperCase() + key.slice(1, 3),
      message: (message, label) => (said = connectMessage(message, label)),
      connect: (from, to, details) => change("value", [...context.store.get().value, `${from}>${to}`], details),
    })
    byCode = connect
    store = context.store
    return { connect }
  },
  slots: (slot) => ({
    root: slot({}),
    step: slot({
      attrs: () => ({ tabindex: "0" }),
      on: {
        keydown: (event, { api }) => {
          if (!api.connect.keydown(event) && event.key === "c") byCode.start("ant-out")
        },
      },
    }),
    port: slot({
      props: { value: "string" },
      attrs: (state, { api, key }) => ({ tabindex: "-1", "data-role": api.connect.role(state, key) }),
      on: {
        pointerdown: (event, { el, api, key }) => {
          el.focus()
          api.connect.pointerdown(event, key, el)
        },
        keydown: (event, { api }) => api.connect.keydown(event),
      },
    }),
  }),
})

const { Root, Step, Port } = createParts(flow, { root: "div", step: "div", port: "div" })

function Page({ radius, refuse }) {
  const [value, setValue] = useState([])
  window.steps = {
    start: (from) => void byCode.start(from),
    aim: (to) => void byCode.target(to || null),
    make: () => void byCode.commit(),
    cancel: () => byCode.cancel(),
  }
  return (
    <Root
      value={value} radius={radius}
      onValueChange={(next, { reason, cancel }) => {
        report(`${next.at(-1)} ${reason}`)
        if (refuse) cancel()
        else setValue(next)
      }}
    >
      <Step data-part="step" />
      {ports.map((key) => <Port key={key} value={key} data-part={key} />)}
      <button data-part="after" />
    </Root>
  )
}

window.snapshot = () => {
  const draft = store.get().drawing
  const roles = ports.map((key) => document.querySelector(`[data-part=${key}]`).dataset.role?.[0] ?? ".")
  const seen = {
    line: draft ? `${draft.from} ${draft.to ?? "-"} ${rounded([draft.x, draft.y])} ${draft.keyboard ? "keys" : "mouse"}` : "-",
    roles: roles.join(""),
    focus: partOf(document.activeElement),
    said,
    events: takeReports(),
  }
  said = "-"
  return seen
}

show(Page)
