import { useState } from "react"
import {
  Autocomplete, AutocompleteClear, AutocompleteContent, AutocompleteInput, AutocompleteItem, AutocompleteList, AutocompleteTrigger,
} from "@ui-sdk/react/autocomplete"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

const item = (value, more) => ({ value, label: value[0].toUpperCase() + value.slice(1), ...more })
const lists = {
  fruits: [item("apple"), item("pineapple"), item("banana"), item("blueberry"), item("blackberry"), item("bilberry", { disabled: true }), item("blue", { keywords: ["sky"] })],
  towns: Array.from({ length: 40 }, (_, at) => item(`town${at}`)),
}

function Page({ items: list = "fruits", text = "", recent, filter, loads, refuse, ...options }) {
  const [items, setItems] = useState(lists[list])
  const [value, setValue] = useState(text)
  const [status, setStatus] = useState("idle")
  window.steps = {
    results: (names) => setItems(names.split(",").filter(Boolean).map((name) => item(name))),
    status: setStatus,
    set: setValue,
  }
  return (
    <>
      <button data-part="before" />
      <Autocomplete
        {...options} items={items} emptyItems={recent && recent.map((name) => item(name))} filter={filter === "none" ? false : undefined} status={status} value={value}
        onValueChange={(next, details) => {
          report(`value ${next || "-"} ${details.reason}${details.item ? ` ${details.item.value}` : ""}`)
          if (refuse && next.toLowerCase().includes(refuse)) details.cancel()
          else setValue(next)
        }}
        onOpenChange={(open, { reason }) => report(`${open ? "open" : "close"} ${reason}`)}
        onSubmit={(next) => report(`submit ${next || "-"}`)}
        onLoadMore={loads && (() => { report("load"); setStatus("loading") })}
      >
        <div data-part="line">
          <AutocompleteInput aria-label="Food" data-part="input" />
          <AutocompleteTrigger aria-label="Open" data-part="trigger" />
          <AutocompleteClear aria-label="Clear" data-part="clear" />
        </div>
        <AutocompleteContent data-part="list">
          <AutocompleteList data-part="rows">
            {(state) => state.items.map((one) => (
              <AutocompleteItem key={one.value} value={one.value} label={one.label} keywords={one.keywords} disabled={one.disabled} data-part={`item:${one.value}`}>
                {one.label}
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <button data-part="after" />
    </>
  )
}

const part = (name) => document.querySelector(`[data-part="${name}"]`)
const nameOf = (element) => partOf(element).replace("item:", "")

window.snapshot = () => {
  const input = part("input")
  const isOpen = input.getAttribute("aria-expanded") === "true"
  const list = part("list") && part("rows")
  const rect = isOpen && part("list").getBoundingClientRect()
  const shown = isOpen ? [...list.querySelectorAll("[data-part]")].filter((row) => !row.closest("[hidden]")) : []
  const rows = shown.map((row) => `${nameOf(row)}${row.hasAttribute("data-disabled") ? "x" : ""}`)
  return {
    open: isOpen ? "open" : "closed",
    focus: partOf(document.activeElement),
    highlighted: isOpen ? nameOf(document.querySelector("[data-highlighted]")) : "-",
    text: input.value || "-",
    caret: input === document.activeElement && !input.readOnly ? `${input.selectionStart},${input.selectionEnd}` : "-",
    rows: rows.length > 12 ? rows.length : rows.join(",") || "-",
    popup: rect ? rounded([rect.x, rect.y, rect.width, rect.height]) : "-",
    scroll: isOpen ? Math.round(list.scrollTop) : 0,
    clear: part("clear") ? "clear" : "-",
    said: takeSaid(),
    events: takeReports(),
  }
}

show(Page)
