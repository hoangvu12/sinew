import { createChange, createResize, definePrimitive, live, resizeMessage } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

let said = "-"
let byCode
let zoom
const size = (words) => words && { width: words[0], height: words[1] }
const frame = definePrimitive({
  name: "frame",
  options: { boxes: "value", settings: "value", onBoxesChange: "callback" },
  state: (options) => ({ boxes: options.boxes, draft: null }),
  sync: (options) => ({ boxes: options.boxes }),
  live: ["draft"],
  api: (context) => {
    const change = createChange(context)
    const settings = context.options().settings
    byCode = createResize(context, {
      boxes: (state) => state.boxes, draft: "draft",
      set: (value, details) => change("boxes", value, details),
      step: () => settings.step ?? 1,
      largeStep: settings.largeStep && (() => settings.largeStep),
      scale: () => settings.scale ?? 1,
      min: (key) => (key === "new" ? { width: 0, height: 0 } : size(settings.min)),
      max: () => size(settings.max),
      disabled: () => settings.disabled ?? false,
      label: (key) => (key === "new" ? "Area" : "Frame"),
      message: (message) => (said = resizeMessage(message)),
    })
    return { resize: byCode }
  },
  slots: (slot) => ({
    root: slot({
      on: {
        pointerdown: (event, { el, api }) => {
          const rect = el.getBoundingClientRect()
          if (event.target === el) api.resize.surfacePointerdown(event, "new", { x: (event.clientX - rect.x) / zoom, y: (event.clientY - rect.y) / zoom }, el)
        },
      },
    }),
    box: slot({
      props: { value: "string" },
      attrs: (state, { api, key }) => ({ tabindex: "0", style: api.resize.boxStyle(state, key) }),
      live: live((state, { api, key }) => ({ style: api.resize.style(state, key), "data-dragging": api.resize.dragging(state, key) })),
      on: {
        pointerdown: (event, { el, api, key }) => api.resize.pointerdown(event, key, "move", el),
        keydown: (event, { api, key }) => api.resize.keydown(event, key, "move"),
      },
    }),
    handle: slot({
      props: { value: "string" },
      attrs: (_state, { api, key }) => ({ ...api.resize.handleAttrs(key), tabindex: "0" }),
      on: {
        pointerdown: (event, { el, api, key }) => api.resize.pointerdown(event, "frame", key, el),
        keydown: (event, { api, key }) => api.resize.keydown(event, "frame", key) || (event.key.startsWith("Arrow") && report(`left ${event.key}`)),
      },
    }),
  }),
})

const { Root, Box, Handle } = createParts(frame, { root: "div", box: "div", handle: "div" })
const names = ["n", "e", "s", "w", "ne", "nw", "se", "sw"]

function Page(settings) {
  zoom = settings.scale ?? 1
  const [boxes, setBoxes] = useState({ frame: { x: 100, y: 60, width: 120, height: 80 }, new: { x: 0, y: 0, width: 0, height: 0 } })
  window.steps = {
    by: (rest) => byCode.resizeBy("frame", rest.split(",")[0], ...rest.split(",").slice(1).map(Number)),
    to: (rest) => byCode.resizeTo("frame", Object.fromEntries(["x", "y", "width", "height"].map((name, at) => [name, Number(rest.split(",")[at])]))),
  }
  return (
    <Root
      boxes={boxes} settings={settings} data-part="board" style={{ transform: `scale(${zoom})` }}
      onBoxesChange={(next, details) => {
        report(`resized ${details.reason}`)
        setBoxes(next)
      }}
    >
      <Box value="frame" data-part="frame" onClick={(event) => event.target === event.currentTarget && report("click frame")}>
        {names.map((name) => <Handle key={name} value={name} data-part={name} onClick={() => report(`click ${name}`)} />)}
      </Box>
      <Box value="new" data-part="new" />
    </Root>
  )
}

window.snapshot = () => {
  const parts = ["frame", "new"].map((name) => document.querySelector(`[data-part=${name}]`))
  const seen = {
    boxes: parts.map((part) => part.getBoundingClientRect()).map(({ x, y, width, height }) => rounded([x, y, width, height])).join(" "),
    dragging: parts.map((part) => part.dataset.dragging ?? "-").join(" "),
    focus: partOf(document.activeElement),
    said,
    events: takeReports(),
  }
  said = "-"
  return seen
}

show(Page)
