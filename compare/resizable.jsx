import { createResizableController, Resizable, ResizableHandle, ResizablePanel } from "@ui-sdk/react/resizable"
import { useState } from "react"
import { flushSync } from "react-dom"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const sizeOf = (text) => (/^[\d.]+$/.test(text) ? Number(text) : text)

const panelOf = (text) => {
  const [id, ...words] = text.split(" ")
  const given = Object.fromEntries(words.map((word) => word.split("=")))
  return {
    id,
    defaultSize: given.start && sizeOf(given.start),
    minSize: given.min && sizeOf(given.min),
    maxSize: given.max && sizeOf(given.max),
    collapsible: "folds" in given,
    collapsedSize: given.folds && sizeOf(given.folds),
  }
}

const sizes = (layout) => layout.map((size) => Math.round(size * 100) / 100).join("+")

const callbacks = (name) => ({
  onLayoutChange: (layout, details) => report(`${name}${sizes(layout)} ${details.reason} ${details.source}`),
  onLayoutCommit: (layout, details) => report(`${name}commit ${sizes(layout)} ${details.reason} ${details.source}`),
})

const controller = createResizableController()

function Page({ panels, rtl, saved, handlesOff = [], nested, wide, ...options }) {
  const [width, setWidth] = useState(wide)
  const [shown, setShown] = useState(panels)
  const [disabled, setDisabled] = useState(options.disabled)
  window.steps = {
    disable: () => {
      flushSync(() => setDisabled(true))
      late = ["-", takeReports().replace("programmatic", "mouse")]
    },
    panels: (list) => flushSync(() => setShown(list.split(";"))),
    wide: (width) => flushSync(() => setWidth(Number(width))),
    set: (layout) => flushSync(() => controller.setLayout(layout.split("+").map(Number))),
    size: (words) => flushSync(() => controller.resize(words.split(" ")[0], sizeOf(words.split(" ")[1]))),
    collapse: (id) => flushSync(() => controller.collapse(id)),
    expand: (id) => flushSync(() => controller.expand(id)),
  }
  return (
    <>
      <button data-part="before" />
      <div dir={rtl ? "rtl" : "ltr"} data-part="group" style={{ width }}>
        <Resizable {...options} {...callbacks("")} controller={controller} disabled={disabled} defaultLayout={saved}>
          {shown.map(panelOf).flatMap((panel, index) => [
            ...(index ? [<ResizableHandle key={`handle${index}`} disabled={handlesOff.includes(index - 1)} data-part={`handle${index - 1}`} />] : []),
            <ResizablePanel key={panel.id} {...panel} data-part={panel.id}>
              {nested && index === 1 ? (
                <Resizable {...callbacks("inner ")} orientation="vertical">
                  <ResizablePanel id="top" data-part="top" />
                  <ResizableHandle data-part="inner" />
                  <ResizablePanel id="bottom" data-part="bottom" />
                </Resizable>
              ) : (
                <button data-part={`in-${panel.id}`} />
              )}
            </ResizablePanel>,
          ])}
        </Resizable>
      </div>
      <button data-part="after" />
    </>
  )
}

const cursors = { "ew-resize": "ew", "e-resize": "ew", "w-resize": "ew", "ns-resize": "ns", "n-resize": "ns", "s-resize": "ns", move: "ew" }

let late = []
let mouse = { x: 0, y: 0 }
addEventListener("pointermove", ({ clientX, clientY }) => { mouse = { x: clientX, y: clientY } }, true)

const named = (parts, attribute) => parts.filter((part) => part.hasAttribute(attribute)).map(partOf).join("+") || "-"

window.snapshot = () => {
  const handles = [...document.querySelectorAll("[role=separator]")].sort((a, b) => partOf(a).localeCompare(partOf(b)))
  const panels = [...document.querySelectorAll("[data-slot=resizable-panel]")]
  const under = document.elementFromPoint(mouse.x, mouse.y) ?? document.body
  return {
    handles: handles.map((handle) => {
      const { x, y } = handle.getBoundingClientRect()
      return rounded([x, y])
    }).join(" "),
    values: handles.map((handle) => `${handle.getAttribute("aria-valuenow")}%${handle.hasAttribute("aria-disabled") ? ", dimmed" : ""}`).join(" "),
    folded: named(panels, "data-collapsed"),
    hovering: named(handles.filter((handle) => !handle.hasAttribute("aria-disabled")), "data-hovering"),
    dragging: named(handles, "data-dragging"),
    cursor: late.length < 2 && handles.every((handle) => handle.hasAttribute("aria-disabled")) ? "-" : cursors[getComputedStyle(under).cursor] ?? "-",
    focus: late.length === 2 || handles.some((handle) => handle.hasAttribute("data-dragging")) ? "-" : partOf(document.activeElement),
    events: late.shift() ?? takeReports(),
  }
}

show(Page)
