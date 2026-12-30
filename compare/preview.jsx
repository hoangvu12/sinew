import { createChange, createPreview, createRovingFocus, definePrimitive, selects } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { partOf, report, show, takeReports, takeSaid } from "./page.jsx"

let preview
let chosen
const isDisabled = (key) => key === "wide"

const fonts = definePrimitive({
  name: "fonts",
  state: () => ({ value: chosen, preview: null, focused: null }),
  api: (context) => {
    const change = createChange(context)
    const roving = createRovingFocus(context, { slot: "font", key: "focused", orientation: () => "horizontal", focusable: ({ key }) => !isDisabled(key), preferred: ({ key }) => key === context.store.get().value })
    preview = createPreview(context, {
      key: "preview",
      slot: "font",
      value: () => context.store.get().value,
      disabled: isDisabled,
      label: (key) => key.toUpperCase(),
      set: (value, details) => (report(`show ${value ?? "-"} ${details.reason}`), change("preview", value, details)),
      choose: (key, details) => (key !== context.store.get().value && report(`value ${key} ${details.reason}`), change("value", key, details)),
    })
    return { roving, preview }
  },
  slots: (slot) => ({
    root: slot({
      state: (state) => ({ shown: state.preview ?? state.value }),
      on: {
        focusout: (event, { el, api }) => {
          if (!api.preview.dragging() && !el.contains(event.relatedTarget)) api.preview.clear({ reason: "focus-out", event })
        },
      },
    }),
    font: slot({
      props: { value: "string" },
      selects: selects({ focused: ({ key }) => [key, null] }),
      attrs: (state, part) => ({ type: "button", tabindex: part.api.roving.tabIndex(state, part), "data-checked": state.value === part.key ? "" : undefined }),
      on: {
        pointerdown: (event, { el, api, key }) => api.preview.pointerdown(event, key, el.parentElement),
        keydown: (event, { el, api, key }) => {
          if (api.preview.keydown(event, key)) return
          const moved = api.roving.keydown(event, el)
          if (moved) api.preview.show(moved.key, { reason: "list-navigation", event })
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
})
const parts = createParts(fonts, { root: "div", font: "button" })

function Page({ keys, value = "sans" }) {
  chosen ??= value
  window.hasKeys = keys
  window.steps = { show: (value) => preview.show(value), clear: () => preview.clear() }
  return (
    <>
      <button data-part="before" />
      <parts.Root data-part="fonts">
        {({ shown }) => (
          <>
            {["sans", "serif", "wide", "mono"].map((font) => <parts.Font key={font} value={font} data-part={font} />)}
            <output>{shown}</output>
          </>
        )}
      </parts.Root>
      <button data-part="after" />
    </>
  )
}

document.addEventListener("keydown", (event) => event.key === "Escape" && !event.defaultPrevented && report("escape"))

window.snapshot = () => ({
  shown: document.querySelector("output").textContent,
  chosen: partOf(document.querySelector("[data-checked]")),
  focus: window.hasKeys ? partOf(document.activeElement) : "-",
  said: takeSaid(),
  events: takeReports(),
})

show(Page)
