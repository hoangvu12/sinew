import { createRovingFocus, createSwipeActions, definePrimitive, live, selects } from "@ui-sdk/core"
import { createParts, usePart } from "@ui-sdk/react/primitive"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

let swipe
let hasFull = false

const rows = definePrimitive({
  name: "rows",
  state: () => ({ open: null, swiping: null, focused: null }),
  live: ["swiping"],
  api: (context) => {
    swipe = createSwipeActions(context, {
      key: "open",
      draft: "swiping",
      disabled: (key) => key === "locked",
      onFullSwipe: hasFull ? (key, side) => (report(`full ${key} ${side}`), true) : undefined,
    })
    return { roving: createRovingFocus(context, { slot: "row", key: "focused" }), swipe }
  },
  slots: (slot) => ({
    root: slot({}),
    row: slot({
      props: { value: "string" },
      selects: selects({ focused: ({ key }) => [key, null] }),
      attrs: (state, part) => ({ tabindex: part.api.roving.tabIndex(state, part) }),
      on: {
        pointerdown: (event, { el, api, key }) => api.swipe.pointerdown(event, key, el),
        keydown: (event, { el, api, key }) => api.swipe.keydown(event, key) || (event.target === el && api.roving.keydown(event, el)),
      },
      bind: (el, part) => {
        const cleanups = [part.api.roving.bind(el, part), part.api.swipe.bindRow(el, part.key)]
        return () => cleanups.forEach((cleanup) => cleanup())
      },
    }),
    content: slot({
      props: { value: "string" },
      live: live((state, { api, key }) => api.swipe.contentAttrs(state, key)),
    }),
    actions: slot({
      props: { row: "string", side: "string" },
      attrs: (state, { props, api }) => api.swipe.actionsAttrs(state, props.row, props.side),
      bind: (el, { props, api }) => api.swipe.bindActions(el, props.row, props.side),
    }),
  }),
})
const parts = createParts(rows, { root: "div", row: "div", content: "div" })

const Actions = ({ row, side, ...props }) => usePart(rows, "actions", { id: `${row}-${side}`, row, side }, props, "div")

function Page({ full }) {
  hasFull = full
  window.steps = { show: (at) => swipe.show(...at.split(",")), close: () => swipe.close() }
  let wasOpen
  const press = (key) => ({
    onPointerDownCapture: () => (wasOpen = swipe.open()?.key === key),
    onClick: () => wasOpen || report(`press ${key}`),
  })
  const action = (name) => <button data-part={name} onClick={() => report(`do ${name}`)} />
  return (
    <>
      <button data-part="before" />
      <parts.Root data-part="rows">
        <parts.Row value="mail" data-part="mail">
          <parts.Content value="mail" data-part="mail-content" {...press("mail")}><i data-part="mark" /></parts.Content>
          <Actions row="mail" side="start">{action("read")}</Actions>
          <Actions row="mail" side="end">{action("later")}{action("delete")}</Actions>
        </parts.Row>
        <parts.Row value="note" data-part="note">
          <parts.Content value="note" data-part="note-content" {...press("note")} />
          <Actions row="note" side="end">{action("drop")}</Actions>
        </parts.Row>
        <parts.Row value="locked" data-part="locked">
          <parts.Content value="locked" data-part="locked-content" />
          <Actions row="locked" side="end">{action("lose")}</Actions>
        </parts.Row>
        <parts.Row value="plain" data-part="plain">
          <parts.Content value="plain" data-part="plain-content" {...press("plain")} />
        </parts.Row>
      </parts.Root>
      <button data-part="after" />
    </>
  )
}

document.addEventListener("pointerdown", (event) => event.target === document.documentElement && !swipe.open() && report("page"), true)

window.snapshot = () => ({
  places: ["mail", "note", "locked", "plain"].map((row) => {
    const content = document.querySelector(`[data-part=${row}-content]`)
    const words = ["swiping", "full"].filter((word) => content.hasAttribute(`data-${word}`))
    const side = content.dataset.swipe ?? []
    return [rounded([(content.firstElementChild ?? content).getBoundingClientRect().x]), ...words].concat(side).join(" ")
  }).join("; "),
  open: swipe.open() ? `${swipe.open().key} ${swipe.open().side}` : "-",
  focus: partOf(document.activeElement),
  events: takeReports(),
})

show(Page)
