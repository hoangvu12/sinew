import { createChange, createViewport, css, definePrimitive, live } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { flushSync } from "react-dom"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const places = { ant: [24, 24, 104, 36], bee: [200, 96, 104, 36], cat: [440, 300, 104, 36], dog: [400, 20, 600, 40] }
let said = "-"
let byCode

const canvas = definePrimitive({
  name: "canvas",
  options: { value: "value", onValueChange: "callback", min: "number", max: "number" },
  state: (options) => ({ value: options.value }),
  sync: (options) => ({ value: options.value }),
  live: ["value"],
  api: (context) => {
    const change = createChange(context)
    const viewport = createViewport(context, {
      key: "value",
      surface: () => context.element("frame"),
      set: (value, details) => change("value", value, details),
      minZoom: () => context.options().min,
      maxZoom: () => context.options().max,
      message: (zoom) => (said = `Zoom ${Math.round(zoom * 100)}%`),
    })
    byCode = viewport
    return { viewport }
  },
  slots: (slot) => ({
    root: slot({}),
    frame: slot({
      attrs: () => ({ tabindex: "0" }),
      on: {
        wheel: (event, { api }) => api.viewport.wheel(event),
        pointerdown: (event, { el, api }) => event.target === el && api.viewport.pointerdown(event),
        click: (event, { el }) => event.target === el && report("click canvas"),
        keydown: (event, { api }) => api.viewport.keydown(event),
      },
      bind: (el, { api }) => api.viewport.bindPan(el),
    }),
    world: slot({
      attrs: () => ({ style: css({ position: "absolute", left: "0", top: "0" }) }),
      live: live((state, { api }) => ({ style: api.viewport.style(state) })),
    }),
    item: slot({
      props: { value: "string" },
      attrs: (state, { key }) => {
        const [left, top, width, height] = places[key]
        return { type: "button", style: css({ position: "absolute", left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }) }
      },
      press: ({ key }) => report(`click ${key}`),
      on: { focus: (event, { el, api }) => api.viewport.reveal(api.viewport.rectOf(el), { padding: 16 }) },
    }),
  }),
})

const { Root, Frame, World, Item } = createParts(canvas, { root: "div", frame: "div", world: "div", item: "button" })

const boxOf = (text) => {
  const [left, top, width, height, ...padding] = text.split(",").map(Number)
  const [side, bottom = side] = padding
  return [{ left, top, right: left + width, bottom: top + height }, { top: side, right: side, bottom, left: side }]
}

function Page({ limit = Infinity, min, max }) {
  const [value, setValue] = useState({ x: 0, y: 0, zoom: 1 })
  window.steps = {
    set: (text) => {
      const [x, y, zoom] = text.split(",").map(Number)
      byCode.setViewport({ x, y, zoom })
    },
    shift: (by) => void document.querySelector("[data-part=bee]").dispatchEvent(new WheelEvent("wheel", { deltaX: Number(by), shiftKey: true, bubbles: true, cancelable: true })),
    pan: (text) => void byCode.panBy(...text.split(",").map(Number)),
    zoom: (text) => void byCode.zoomTo(Number(text)),
    factor: (text) => {
      const [factor, x, y] = text.split(",").map(Number)
      byCode.zoomBy(factor, { x, y })
    },
    fit: (text) => {
      const [box, padding] = boxOf(text)
      byCode.fit(box, { padding })
    },
    fill: (text) => void byCode.fit(boxOf(text)[0], { padding: 0, maxZoom: 9 }),
    points: (text) => {
      const [x, y] = text.split(",").map(Number)
      const [here, there, seen] = [byCode.toCanvas(x, y), byCode.toScreen({ x, y }), byCode.visible()]
      report([here.x, here.y, there.x, there.y, seen.left, seen.top, seen.right, seen.bottom].map(Math.round).join(","))
    },
  }
  return (
    <Root
      value={value} min={min} max={max}
      onValueChange={(next, { reason }) => {
        report(reason)
        flushSync(() => setValue({ ...next, x: Math.min(limit, next.x) }))
      }}
    >
      <Frame data-part="frame">
        <World>
          {Object.keys(places).map((key) => <Item key={key} value={key} data-part={key} />)}
        </World>
      </Frame>
    </Root>
  )
}

window.snapshot = () => {
  const { x, y, zoom } = byCode.get()
  const focus = partOf(document.activeElement)
  const box = document.querySelector("[data-part=bee]").getBoundingClientRect()
  const seen = {
    at: rounded([x, y, zoom * 100]),
    bee: rounded([box.x, box.y, box.width, box.height]),
    focus: focus === "frame" ? "-" : focus,
    panning: document.querySelector("[data-part=frame]").hasAttribute("data-panning"),
    said,
    events: takeReports(),
  }
  said = "-"
  return seen
}

show(Page)
