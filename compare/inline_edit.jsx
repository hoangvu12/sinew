import { flushSync } from "react-dom"
import { createChange, createInlineEdit, definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { partOf, report, show, takeReports } from "./page.jsx"

const order = ["name", "price", "sku"]
let api

const product = definePrimitive({
  name: "product",
  state: () => ({ product: { name: "Desk lamp", price: "49", sku: "LMP-204" }, editing: null }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    const fields = new Map()
    const edit = createInlineEdit(context, {
      key: "editing",
      value: (id) => store.get().product[id],
      commit: (id, text, details) => {
        report(`save ${id} ${text.replaceAll("\n", "/") || "-"} ${details.reason}`)
        return !text.includes("x") && change("product", { ...store.get().product, [id]: text }, details)
      },
      disabled: (id) => id === "sku",
    })
    api = edit
    return {
      edit,
      bindField(el, id) {
        fields.set(id, el)
        return () => void fields.delete(id)
      },
      inputKeydown(event) {
        const id = store.get().editing
        if (edit.inputKeydown(event) && event.key === "Tab") fields.get(order[order.indexOf(id) + 1])?.focus()
      },
    }
  },
  slots: (slot) => ({
    root: slot({}),
    field: slot({
      props: { value: "string" },
      state: (state, { key }) => ({ text: state.product[key], editing: state.editing === key }),
      attrs: () => ({ tabindex: "0" }),
      on: {
        keydown: (event, { el, api, key }) => event.target === el && api.edit.keydown(event, key),
        dblclick: (event, { api, key }) => api.edit.dblclick(event, key),
      },
      bind: (el, { api, key }) => api.bindField(el, key),
    }),
    input: slot({
      on: { keydown: (event, { api }) => api.inputKeydown(event), focusout: (event, { api }) => api.edit.end("focus-out", event) },
      bind: (el, { api }) => api.edit.bindInput(el),
    }),
    rename: slot({ attrs: () => ({ type: "button" }), press: ({ api }) => api.edit.start("name") }),
  }),
})

const { Root, Field, Input, Rename } = createParts(product, { root: "div", field: "div", input: "input", rename: "button" })
const values = {}

function Page({ lines }) {
  window.steps = { stop: () => flushSync(() => api.cancel()), save: () => flushSync(() => api.end()) }
  return (
    <Root>
      <Rename data-part="rename" />
      {order.map((id) => (
        <Field key={id} value={id} data-part={id}>
          {({ text, editing }) => {
            values[id] = text
            return editing ? <Input data-part="input" render={lines ? <textarea /> : undefined} /> : null
          }}
        </Field>
      ))}
      <button data-part="after" />
    </Root>
  )
}

window.snapshot = () => {
  const input = document.querySelector("[data-part=input]")
  return {
    focus: partOf(document.activeElement),
    editing: input ? partOf(input.parentElement) : "-",
    text: input ? input.value.replaceAll("\n", "/") || "empty" : "-",
    caret: input ? `${input.selectionStart} to ${input.selectionEnd}` : "-",
    values: order.map((id) => values[id].replaceAll("\n", "/") || "empty").join(", "),
    events: takeReports(),
  }
}

show(Page)
