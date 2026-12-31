import { useState } from "react"
import { createWaterfallController, Waterfall, WaterfallBar, WaterfallCell, WaterfallIndicator, WaterfallMark, WaterfallRow, WaterfallRowHeader } from "@ui-sdk/react/waterfall"
import { partOf, report, show, takeReports } from "./page.jsx"

const span = (value, start, duration, children) => ({ value, label: value, start, duration, children })
const trace = [
  span("page", 0, 1200, [span("dns", 0, 38), span("connect", 38, 62.5, [span("tls", 55, 45)]), span("reply", 100.5, 700)]),
  span("script", 820, 240, [span("parse", 830, 90)]),
  span("paint", 1100, 90),
]
const long = [...trace, ...Array.from({ length: 30 }, (_, at) => span(`call${at}`, at * 10, 5))]
const controller = createWaterfallController()

function Page({ long: isLong, value: start = null, expanded: opened = [], refuses, ring }) {
  window.showsRing = ring
  const [value, setValue] = useState(start)
  const [expanded, setExpanded] = useState(opened)
  const items = isLong ? long : trace
  window.steps = {
    open_all: () => controller.expandAll(),
    close_all: () => controller.collapseAll(),
    reveal: (name) => controller.reveal(name),
  }
  const changing = (set, word) => (next, details) => {
    report(`${word} ${[].concat(next ?? []).join("+") || "none"} ${details.reason}`)
    if (refuses) details.cancel()
    else set(next)
  }
  const rows = (list) => list.flatMap((item) => [item, ...rows(item.children ?? [])])
  return (
    <>
      <button data-part="before" />
      <Waterfall data-part="trace" aria-label="Trace" items={items} controller={controller} value={value} onValueChange={changing(setValue, "value")} expanded={expanded} onExpandedChange={changing(setExpanded, "open")}>
        {rows(items).map(({ value: name }) => (
          <WaterfallRow key={name} value={name} data-part={name}>
            <WaterfallRowHeader data-part={`${name}>name`}>
              <WaterfallIndicator data-part={`${name}>arrow`} />
            </WaterfallRowHeader>
            <WaterfallCell data-part={`${name}>size`} />
            <WaterfallBar data-part={`${name}>bar`} />
          </WaterfallRow>
        ))}
      </Waterfall>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const list = document.querySelector("[role=treegrid]")
  const shown = [...list.querySelectorAll("[role=row]")].filter((row) => !row.hidden)
  return {
    focus: partOf(document.activeElement) + (window.showsRing && document.activeElement.matches(":focus-visible") ? " ring" : ""),
    rows: shown.slice(0, 8).map(partOf).join("+"),
    value: partOf(list.querySelector("[aria-selected=true]")),
    scroll: Math.round(list.scrollTop),
    events: takeReports(),
  }
}

show(Page)
