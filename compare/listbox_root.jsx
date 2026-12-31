import { useState } from "react"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const names = ["apple", "banana", "blueberry", "grape", "lemon", "melon", "orange", "orange fig"]
const towns = Array.from({ length: 30 }, (_, at) => `town${at}`)

function Page({ items: list, disabledItems = ["grape"], values: start = [], refuses, ...options }) {
  const [items, setItems] = useState(list === "towns" ? towns : names)
  const [values, setValues] = useState(options.multiple ? start : (start[0] ?? null))
  window.steps = {
    take: (name) => setItems(items.filter((item) => item !== name)),
    set: (text) => setValues(options.multiple ? text.split(",").filter(Boolean) : text || null),
  }
  const change = (next, details) => {
    report(`${[].concat(next ?? []).join("+") || "none"} ${details.reason} ${details.source.replace("programmatic", "virtual")}`)
    if (refuses) details.cancel()
    else setValues(next)
  }
  const row = (name) => <ListboxItem key={name} value={name} disabled={disabledItems.includes(name)} data-part={name}>{name}</ListboxItem>
  return (
    <>
      <button data-part="before" />
      <Listbox {...options} aria-label="Food" value={values} onValueChange={change} data-part="list">{items.map(row)}</Listbox>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const list = document.querySelector("[role=listbox]")
  const selected = [...list.querySelectorAll("[aria-selected=true]")].map(partOf)
  return {
    focus: partOf(document.activeElement).replace("list", "-"),
    highlighted: partOf(list.querySelector("[data-highlighted]")),
    selected: selected.join("+") || "-",
    scroll: rounded([list.scrollTop]),
    events: takeReports(),
  }
}

show(Page)
