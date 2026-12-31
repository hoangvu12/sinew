import { createChange, createSpans, definePrimitive, stackSpans } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { frames, holdFrames } from "./frames.jsx"
import { Fragment } from "react"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

holdFrames()

let made = 0
let isDrawing = false
let settings
let spans

const plan = definePrimitive({
  name: "plan",
  state: () => ({
    spans: settings.spans.map((words) => {
      const [id, track, start, end, locked] = words.split(" ")
      return { id, track, start: Number(start), end: Number(end), locked: Boolean(locked) }
    }),
    draft: null,
  }),
  api: (context) => {
    const change = createChange(context)
    const given = (name) => (settings[name] === undefined ? undefined : () => settings[name])
    spans = createSpans(context, {
      key: "spans",
      draft: "draft",
      set: (value, details) => (report(`${details.reason} ${details.action} ${details.id}`), (made += details.action === "draw"), change("spans", value, details)),
      axis: settings.across ? "x" : "y",
      max: () => 20,
      overlap: settings.overlap,
      minSize: given("minSize"),
      maxSize: given("maxSize"),
      size: given("size"),
      create: settings.draws ? (span) => ({ ...span, id: `new${made}` }) : undefined,
      disabled: (span) => span.locked,
      createAutoScroll: settings.scrolls ? {} : false,
    })
    return { spans }
  },
  slots: (slot) => ({
    root: slot({ state: (state, { api }) => ({ shown: api.spans.spans(state) }) }),
    track: slot({
      props: { value: "string" },
      bind: (el, { api, key }) => api.spans.bindTrack(el, key),
      on: { pointerdown: (event, { api, key }) => api.spans.trackPointerdown(event, key) },
    }),
    span: slot({
      props: { value: "string" },
      attrs: (state, { api, key }) => ({ tabindex: "0", ...api.spans.spanAttrs(state, key) }),
      bind: (el, { api, key }) => api.spans.bindSpan(el, key),
      on: {
        pointerdown: (event, { api, key }) => api.spans.spanPointerdown(event, key),
        keydown: (event, { api, key }) => api.spans.keydown(event, key),
      },
    }),
  }),
})
const parts = createParts(plan, { root: "div", track: "div", span: "div" })

const styleOf = (text) => Object.fromEntries(text.split(";").map((line) => line.split(/:(.*)/)).map(([name, value]) => [name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase()), value]))

const tracks = ["mon", "tue", "wed"]

function Page(given) {
  settings = given
  window.steps = {
    frames,
    set: (words) => {
      const [id, start, end] = words.split(",")
      const patch = {}
      const now = spans.spans({ spans: window.shown, draft: null }).find((span) => span.id === id)
      if (Number(start) !== now.start) patch.start = Number(start)
      if (Number(end) !== now.end) patch.end = Number(end)
      spans.update(id, patch)
    },
    remove: (id) => spans.remove(id),
  }
  const Around = settings.scrolls ? "section" : Fragment
  return (
    <>
      <button data-part="before" />
      <Around>
      <parts.Root data-part={settings.across ? "across" : "down"}>
        {({ shown }) => {
          window.shown = shown
          const lanes = stackSpans(shown)
          return [
            ...tracks.map((track) => <parts.Track key={track} value={track} data-part={track} onPointerDown={(event) => (isDrawing = event.target === event.currentTarget)} />),
            ...shown.map((span) => (
              <div key={span.id} data-over={tracks.indexOf(span.track)}>
                <parts.Span value={span.id} data-part={span.id} onClick={() => report(`click ${span.id}`)} style={styleOf(spans.spanStyle(span, lanes.get(span.id)))}>
                  <i data-span-edge="start" />
                  <i data-span-edge="end" />
                </parts.Span>
              </div>
            )),
          ]
        }}
      </parts.Root>
      </Around>
      <button data-part="after" />
    </>
  )
}

for (const name of ["pointerup", "keydown"]) document.addEventListener(name, () => (isDrawing = false), true)

window.snapshot = () => ({
  spans: window.shown.map((span) => {
    const element = document.querySelector(`[data-part=${span.id}]`)
    const { x, y, width, height } = element.getBoundingClientRect()
    const word = ["dragging", "resizing", "drawing"].find((name) => element.hasAttribute(`data-${name}`)) ?? []
    return [span.id, span.track, `${span.start}-${span.end}`, rounded([x, y, width, height])].concat(word).join(" ")
  }).join("; ") || "-",
  focus: isDrawing ? "-" : partOf(document.activeElement),
  said: takeSaid(),
  events: takeReports(),
})

show(Page)
