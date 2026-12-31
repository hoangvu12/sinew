import { useState } from "react"
import {
  Select, SelectClear, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectList,
  SelectScrollDownArrow, SelectScrollUpArrow, SelectSelectAll, SelectStatus, SelectTrigger, SelectValue,
} from "@ui-sdk/react/select"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

const group = (label, items) => ({ type: "group", label, items })
const item = (value, more) => ({ value, label: value[0].toUpperCase() + value.slice(1), ...more })
const food = [
  group("Fruit", [item("apple"), item("banana"), item("blueberry"), item("grape", { disabled: true }), item("lemon", { keywords: ["Citrus", "sour bite"] })]),
  group("Vegetables", [item("broccoli"), item("carrot"), item("leek")]),
]
const towns = (from, to) => Array.from({ length: to - from }, (_, at) => item(`town${from + at}`))
const short = (one, query) => (one.label.toLowerCase().includes(query.toLowerCase()) ? 1 / one.label.length : 0)
const filters = { startsWith: "startsWith", none: false, short }
let now

function Page({ items: list = "food", values: start = [], multiple, filter, all, isRough, isComposed, loads, arrows, readOnly, loop, animated, plain }) {
  const [items, setItems] = useState(list === "food" ? food : towns(0, 40))
  const [values, setValues] = useState(multiple ? start : (start[0] ?? null))
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("idle")
  now = { values: [].concat(values ?? []), query, isRough }
  window.steps = {
    add: (count) => setItems([...items, ...towns(items.length, items.length + Number(count))]),
    results: (names) => setItems(names.split(",").filter(Boolean).map((name) => item(name))),
    status: setStatus,
  }
  const row = (one) => (
    <SelectItem key={one.value} value={one.value} label={one.label} disabled={one.disabled} data-part={`item:${one.value}`}>{one.label}</SelectItem>
  )
  return (
    <>
      <Select
        items={isComposed ? undefined : items} multiple={multiple} filter={filters[filter]} readOnly={readOnly} loop={loop} status={status} value={values}
        onValueChange={(next, { reason }) => { report(`value ${[].concat(next ?? []).join("+")} ${reason}`); setValues(next) }}
        onQueryChange={(next, { reason }) => { report(`query ${next} ${reason}`); setQuery(next) }}
        onOpenChange={(open, { reason }) => report(`${open ? "open" : "close"} ${reason}`)}
        onLoadMore={loads && (() => { report("load"); setStatus("loading") })}
      >
        <SelectTrigger aria-label="Food" data-part="trigger"><SelectValue placeholder="Pick" /></SelectTrigger>
        <SelectClear data-part="clear">x</SelectClear>
        <SelectContent data-part="list" className={animated ? "animated" : ""}>
          <SelectInput aria-label="Search" data-part="search" />
          {arrows && <SelectScrollUpArrow data-part="up" />}
          <SelectList data-part="rows">
            {(state) => (
              <>
                {all === "list" && <SelectSelectAll data-part="item:all">All</SelectSelectAll>}
                {(isComposed ? items : state.items).map((one) => one.type === "group" ? (
                  <SelectGroup key={one.label}>
                    <SelectGroupLabel data-part={`heading:${one.label}`}>{one.label}</SelectGroupLabel>
                    {all === "groups" && <SelectSelectAll data-part={`item:all ${one.label}`}>All</SelectSelectAll>}
                    {one.items.map(row)}
                  </SelectGroup>
                ) : row(one))}
              </>
            )}
          </SelectList>
          {arrows && <SelectScrollDownArrow data-part="down" />}
          {!plain && <SelectStatus data-part="status">{({ loading, count }) => (loading ? "loading" : `${count}`)}</SelectStatus>}
          {!plain && <SelectEmpty data-part="empty">Nothing</SelectEmpty>}
        </SelectContent>
      </Select>
      <button data-part="after" />
    </>
  )
}

const part = (name) => document.querySelector(`[data-part="${name}"]`)
const nameOf = (element) => partOf(element).replace("item:", "")
const checks = { true: "+", mixed: "~" }

window.snapshot = () => {
  const isOpen = part("trigger").getAttribute("aria-expanded") === "true"
  const list = isOpen && part("rows")
  const rect = isOpen && part("list").getBoundingClientRect()
  const shown = list ? [...list.querySelectorAll("[data-part]")].filter((row) => !row.closest("[hidden]")) : []
  const rows = shown.map((row) => `${checks[row.getAttribute("aria-checked") ?? row.getAttribute("aria-selected")] ?? ""}${nameOf(row)}`)
  const scroll = list ? list.scrollTop : 0
  return {
    open: isOpen ? "open" : "closed",
    focus: partOf(document.activeElement),
    highlighted: isOpen && !now.isRough ? nameOf(document.querySelector("[data-highlighted]")) : "-",
    values: now.values.join("+") || "-",
    query: now.query || "-",
    rows: rows.length > 12 ? rows.length : rows.join(",") || "-",
    popup: rect ? rounded([rect.x, rect.y, rect.width, rect.height]) : "-",
    scroll: now.isRough ? Math.round(scroll / 200) * 200 : Math.round(scroll),
    around: ["up", "down", "clear"].filter((name) => part(name)?.offsetHeight).join(",") || "-",
    status: isOpen && part("status") ? `${part("status").textContent}${part("empty").textContent}` : "-",
    said: takeSaid(),
    events: takeReports(),
  }
}

show(Page)
