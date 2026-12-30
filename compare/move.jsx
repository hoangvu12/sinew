import { createChange, createMove, definePrimitive, live, moveMessage } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

let said = "-"
let byCode
const board = definePrimitive({
  name: "board",
  options: { places: "value", settings: "value", onPlacesChange: "callback" },
  state: (options) => ({ places: options.places, moving: null }),
  sync: (options) => ({ places: options.places }),
  live: ["moving"],
  api: (context) => {
    const change = createChange(context)
    const settings = () => context.options().settings
    byCode = createMove(context, {
      key: "places", draft: "moving",
      set: (value, details) => change("places", value, details),
      step: () => settings().step ?? 1,
      largeStep: settings().largeStep && (() => settings().largeStep),
      scale: () => settings().scale ?? 1,
      group: (key) => ((settings().group ?? []).includes(key) ? settings().group : [key]),
      disabled: (key) => (settings().fixed ?? []).includes(key),
      bounds: () => settings().bounded && { minX: 0, minY: 10, maxX: 100, maxY: 90 },
      label: (key) => key.toUpperCase(),
      message: (message) => (said = moveMessage(message)),
    })
    return { move: byCode }
  },
  slots: (slot) => ({
    root: slot({}),
    card: slot({
      props: { value: "string" },
      attrs: (state, { key }) => ({ tabindex: "0", style: `left:${state.places[key].x}px;top:${state.places[key].y}px` }),
      live: live((state, { api, key }) => ({ "data-dragging": api.move.dragging(state, key) ? "" : undefined, style: api.move.style(state, key) })),
      on: {
        keydown: (event, { api, key }) => api.move.keydown(event, key) || (event.key.startsWith("Arrow") && report(`left ${event.key}`)),
        pointerdown: (event, { el, api, key }) => api.move.pointerdown(event, key, el),
      },
    }),
  }),
})

const { Root, Card } = createParts(board, { root: "div", card: "div" })
const names = ["a", "b", "c"]

function Page(settings) {
  const [places, setPlaces] = useState({ a: { x: 20, y: 20 }, b: { x: 120, y: 80 }, c: { x: 20, y: 160 } })
  window.steps = {
    by: (rest) => byCode.moveBy(rest.split(",")[0].split("+"), ...rest.split(",").slice(1).map(Number)),
    to: (rest) => byCode.moveTo(rest.split(",")[0], { x: Number(rest.split(",")[1]), y: Number(rest.split(",")[2]) }),
  }
  return (
    <Root
      places={places} settings={settings} data-part="board" style={{ transform: `scale(${settings.scale ?? 1})` }}
      onPlacesChange={(next, details) => {
        report(`moved ${details.reason}`)
        setPlaces(next)
      }}
    >
      {names.map((name) => <Card key={name} value={name} data-part={name} onClick={() => report(`click ${name}`)} />)}
    </Root>
  )
}

window.snapshot = () => {
  const places = names.map((name) => document.querySelector(`[data-part=${name}]`).getBoundingClientRect())
  const seen = {
    places: places.map(({ x, y }) => rounded([x, y])).join(" "),
    dragging: [...document.querySelectorAll("[data-dragging]")].map(partOf).join("+") || "-",
    focus: partOf(document.activeElement),
    said,
    events: takeReports(),
  }
  said = "-"
  return seen
}

show(Page)
