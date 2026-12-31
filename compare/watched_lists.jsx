import { useState } from "react"
import { createListboxController, Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import { observe } from "@ui-sdk/react/observe"
import { createTreeController, Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@ui-sdk/react/tree"
import { createWaterfallController, Waterfall, WaterfallIndicator, WaterfallRow, WaterfallRowHeader } from "@ui-sdk/react/waterfall"
import { report, show, takeReports } from "./page.jsx"

const foods = ["apple", "lemon", "melon"]
const files = [{ value: "docs", label: "Docs", children: [{ value: "notes", label: "Notes" }] }, { value: "music", label: "Music" }]
const trace = [{ value: "page", label: "Page", start: 0, duration: 9, children: [{ value: "reply", label: "Reply", start: 1, duration: 5 }] }, { value: "paint", label: "Paint", start: 9, duration: 2 }]
const food = createListboxController()
const tree = createTreeController()
const spans = createWaterfallController()

function Files({ items }) {
  return items.map(({ value, children }) => (
    <TreeItem key={value} value={value} branch={children !== undefined}>
      <div data-part={value}>
        {children && <TreeItemIndicator data-part={`${value}>arrow`} />}
        <TreeItemLabel>{titled(value)}</TreeItemLabel>
      </div>
      {children && <TreeGroup><Files items={children} /></TreeGroup>}
    </TreeItem>
  ))
}

function Page() {
  const [hour, setHour] = useState("h1")
  const rows = (list) => list.flatMap((item) => [item, ...rows(item.children ?? [])])
  window.steps = {
    empty: () => (food.setValue([]), tree.setValue(null)),
    show: (value) => spans.setValue(value),
  }
  return (
    <>
      <Listbox aria-label="Food" multiple controller={food} data-part="food">
        {foods.map((name) => <ListboxItem key={name} value={name} data-part={name}>{titled(name)}</ListboxItem>)}
      </Listbox>
      <Tree aria-label="Files" items={files} controller={tree} expandOnClick={false} data-part="files"><Files items={files} /></Tree>
      <Waterfall aria-label="Trace" items={trace} controller={spans} data-part="trace">
        {rows(trace).map(({ value }) => (
          <WaterfallRow key={value} value={value} data-part={value}>
            <WaterfallRowHeader>{titled(value)}<WaterfallIndicator data-part={`${value}>arrow`} /></WaterfallRowHeader>
          </WaterfallRow>
        ))}
      </Waterfall>
      <Listbox aria-label="Hour" value={hour} onValueChange={setHour} data-part="hours">
        {["h1", "h2", "h3"].map((name) => <ListboxItem key={name} value={name} data-part={name}>{titled(name)}</ListboxItem>)}
      </Listbox>
    </>
  )
}

const titled = (value) => value.charAt(0).toUpperCase() + value.slice(1)
const word = (value) => [].concat(value ?? "").map(titled).join(", ")

window.snapshot = () => ({ changes: takeReports() })

show(Page)

const start = window.start
window.start = (settings) => {
  observe(({ label, key, previous, value, reason, source }) => key === "value" && report(`${label} ${word(previous)}>${word(value)} ${reason} ${source}`))
  start(settings)
}
