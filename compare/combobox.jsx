import { useState } from "react"
import {
  Combobox, ComboboxChip, ComboboxChipRemove, ComboboxChips, ComboboxChipsOverflow, ComboboxClear, ComboboxContent, ComboboxCreate,
  ComboboxEmpty, ComboboxGroup, ComboboxGroupLabel, ComboboxInput, ComboboxItem, ComboboxList, ComboboxSelectAll, ComboboxStatus,
  ComboboxTrigger, ComboboxValue,
} from "@ui-sdk/react/combobox"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

const item = (value, more) => ({ value, label: value[0].toUpperCase() + value.slice(1), ...more })
const group = (label, items) => ({ type: "group", label, items })
const lists = {
  fruits: [item("apple"), item("banana"), item("blueberry"), item("grape", { disabled: true }), item("lemon", { keywords: ["Citrus"] }), item("melon")],
  groups: [group("Fruit", [item("apple"), item("banana")]), group("Vegetables", [item("broccoli"), item("leek")])],
  towns: Array.from({ length: 40 }, (_, at) => item(`town${at}`)),
}
const highlights = { off: false, always: "always", selected: "selected" }
let now
let finish

function Page({
  items: list = "fruits", values: start = [], recent, filter, auto, all, creates, minLength, waits, chips, overflow, inside, hasStatus, loads, refuse,
  summary, animated, rtl, ...options
}) {
  const { multiple } = options
  const [items, setItems] = useState(lists[list])
  const [value, setValue] = useState(multiple ? start : (start[0] ?? null))
  const [query, setQuery] = useState(inside ? "" : undefined)
  const [status, setStatus] = useState("idle")
  now = { values: [].concat(value ?? []), chips }
  window.steps = {
    results: (names) => setItems(names.split(",").filter(Boolean).map((name) => item(name.replace("!", ""), { disabled: name.endsWith("!") }))),
    status: setStatus,
    query: setQuery,
    set: (names) => setValue(multiple ? names.split(",").filter(Boolean) : names || null),
    done: () => finish(),
  }
  const create = (text) => {
    report(`create ${text}`)
    const add = () => {
      setItems((held) => [...held, item(text.toLowerCase())])
      setValue((held) => (multiple ? [...held, text.toLowerCase()] : text.toLowerCase()))
    }
    if (!waits) return add()
    return new Promise((done) => (finish = () => { add(); done() }))
  }
  const input = <ComboboxInput aria-label="Food" data-part="input" autoFocus={inside} />
  const row = (one) => (
    <ComboboxItem key={one.value} value={one.value} label={one.label} keywords={one.keywords} disabled={one.disabled} data-part={`item:${one.value}`}>
      {one.label}
    </ComboboxItem>
  )
  return (
    <>
      <button data-part="before" />
      <Combobox
        {...options} items={items} value={value} status={status} query={query}
        emptyItems={recent && recent.map((name) => item(name))}
        filter={filter === "none" ? false : filter} autoHighlight={highlights[auto]}
        onValueChange={(next, details) => {
          report(`value ${[].concat(next ?? []).join("+") || "-"} ${details.reason}`)
          if ([].concat(next ?? []).includes(refuse)) details.cancel()
          else setValue(next)
        }}
        onQueryChange={(next, { reason }) => {
          if (!inside || reason === "input-change") report(`query ${next || "-"} ${reason}`)
          if (query !== undefined) setQuery(next)
        }}
        onOpenChange={(open, { reason }) => {
          report(`${open ? "open" : "close"} ${reason}`)
          if (open && inside) setQuery("")
        }}
        onOpenChangeComplete={(open) => { if (!open && inside) part("trigger").focus() }}
        onLoadMore={loads && (() => { report("load"); setStatus("loading") })}
      >
        <div data-part="line">
          {chips ? (
            <ComboboxChips data-part="chips">
              <ComboboxValue>
                {(state) => state.value.map((one) => (
                  <ComboboxChip key={one} value={one} data-part={`chip:${one}`}>
                    <ComboboxChipRemove aria-label="Remove" data-part={`remove:${one}`} />
                  </ComboboxChip>
                ))}
              </ComboboxValue>
              {overflow && <ComboboxChipsOverflow data-part="overflow" />}
              {input}
            </ComboboxChips>
          ) : !inside && input}
          <ComboboxTrigger aria-label="Open" data-part="trigger" />
          <ComboboxClear aria-label="Clear" data-part="clear" />
        </div>
        {summary && <output data-part="summary"><ComboboxValue maxLabels={Number(summary)} /></output>}
        <ComboboxContent data-part="list" className={animated ? "animated" : ""}>
          {inside && input}
          <ComboboxList data-part="rows">
            {(state) => (
              <>
                {all && <ComboboxSelectAll data-part="item:all">All</ComboboxSelectAll>}
                {state.items.map((one) => one.type === "group" ? (
                  <ComboboxGroup key={one.label}>
                    <ComboboxGroupLabel data-part={`heading:${one.label}`}>{one.label}</ComboboxGroupLabel>
                    {one.items.map(row)}
                  </ComboboxGroup>
                ) : row(one))}
                {creates && <ComboboxCreate data-part="item:create" onCreate={create} minLength={minLength} />}
              </>
            )}
          </ComboboxList>
          {hasStatus && <ComboboxStatus data-part="status">{({ loading, count }) => (loading ? "loading" : `${count}`)}</ComboboxStatus>}
          {hasStatus && <ComboboxEmpty data-part="empty">Nothing</ComboboxEmpty>}
        </ComboboxContent>
      </Combobox>
      <button data-part="after" />
    </>
  )
}

const part = (name) => document.querySelector(`[data-part="${name}"]`)
const nameOf = (element) => partOf(element).replace("item:", "")
const checks = { true: "+", mixed: "~" }

window.snapshot = () => {
  const input = part("input")
  const isOpen = part("trigger").getAttribute("aria-expanded") === "true"
  const list = part("list") && part("rows")
  const rect = isOpen && part("list").getBoundingClientRect()
  const shown = list ? [...list.querySelectorAll("[data-part]")].filter((row) => !row.closest("[hidden]")) : []
  const rows = shown.map((row) => `${checks[row.getAttribute("aria-checked") ?? row.getAttribute("aria-selected")] ?? ""}${nameOf(row)}${row.hasAttribute("data-disabled") ? "x" : ""}${row.hasAttribute("data-pending") ? "…" : ""}`)
  const seen = [...document.querySelectorAll("[data-part^=chip\\:]")].filter((chip) => !chip.hidden).map((chip) => nameOf(chip).slice(5))
  const around = ["clear", "overflow", "summary"].filter((name) => part(name)?.offsetHeight)
  const isTyping = input && input === document.activeElement
  return {
    open: isOpen ? "open" : "closed",
    focus: partOf(document.activeElement),
    highlighted: isOpen ? nameOf(document.querySelector("[data-highlighted]")) : "-",
    values: now.values.join("+") || "-",
    text: input?.value || "-",
    caret: isTyping && !input.readOnly ? `${input.selectionStart},${input.selectionEnd}` : "-",
    rows: rows.length > 12 ? rows.length : rows.join(",") || "-",
    popup: rect ? rounded([rect.x, rect.y, rect.width, rect.height]) : "-",
    scroll: list ? Math.round(list.scrollTop) : 0,
    chips: now.chips ? seen.join(",") || "-" : "-",
    around: around.map((name) => (name === "clear" ? name : part(name).textContent)).join("; ") || "-",
    status: isOpen ? `${part("status")?.textContent ?? ""}${part("empty")?.textContent ?? ""}` || "-" : "-",
    said: takeSaid(),
    events: takeReports(),
  }
}

show(Page)
