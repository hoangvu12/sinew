import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry" },
  { value: "grape", label: "Grape", disabled: true },
  { value: "lemon", label: "Old lemon" },
  { value: "mango", label: "Mango" },
  { value: "orange", label: "Orange" },
]
const letters = "abcdefghijklmnopqrstuvwxyz"
const towns = Array.from({ length: 60 }, (_, at) => ({
  value: `town${at}`, label: `${letters[(at * 7) % 26]}town ${at}`, disabled: at % 13 === 5,
}))
const bare = { position: "absolute", padding: 0, border: 0, width: 20, height: 20 }
let chosen

function Page({ items: list = "fruits", values: start = [], trigger = [40, 100, 160, 32], multiple, readOnly, disabled, loop, side, align, scrollPadding, refuse }) {
  const [items, setItems] = useState(list === "fruits" ? fruits : towns)
  const [values, setValues] = useState(multiple ? start : (start[0] ?? null))
  chosen = [].concat(values ?? [])
  window.steps = {
    remove: (value) => setItems(items.filter((item) => item.value !== value)),
    disable: (value) => setItems(items.map((item) => (item.value === value ? { ...item, disabled: true } : item))),
  }
  return (
    <>
      <button data-part="before" style={{ ...bare, left: 0, top: 0 }} />
      <Select
        items={items} multiple={multiple} readOnly={readOnly} disabled={disabled} loop={loop} value={values}
        onValueChange={(next, { reason }) => {
          report(`value ${[].concat(next ?? []).join("+")} ${reason}`)
          if (![].concat(next ?? []).includes(refuse)) setValues(next)
        }}
        onOpenChange={(open, { reason }) => report(`${open ? "open" : "close"} ${reason}`)}
      >
        <SelectTrigger aria-label="Fruit" data-part="trigger" style={{ left: trigger[0], top: trigger[1], width: trigger[2], height: trigger[3] }}>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent data-part="list" side={side} align={align} style={{ scrollPaddingBlock: scrollPadding }}>
          {items.map((item, at) => (
            <SelectItem key={item.value} value={item.value} disabled={item.disabled} data-part={`item:${item.value}`} style={{ height: list === "uneven" && at % 4 === 1 ? 61 : 28 }}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <button data-part="after" style={{ ...bare, left: 620, top: 460 }} />
    </>
  )
}

const nameOf = (element) => partOf(element).replace("item:", "")

window.snapshot = () => {
  const list = document.querySelector("[role=listbox]")
  const isOpen = document.querySelector("[data-part=trigger]").getAttribute("aria-expanded") === "true"
  const highlighted = isOpen ? document.querySelector("[data-highlighted]") : null
  const active = document.activeElement.hasAttribute("data-disabled") ? highlighted : document.activeElement
  const rect = isOpen && list ? list.getBoundingClientRect() : null
  return {
    open: isOpen ? "open" : "closed",
    focus: `${nameOf(active)}${active?.getAttribute("aria-selected") === "true" ? " chosen" : ""}`,
    highlighted: nameOf(highlighted),
    values: chosen.join("+") || "-",
    popup: rect ? rounded([rect.x, rect.y, rect.width, rect.height]) : "-",
    growsFrom: rect ? rounded(getComputedStyle(list).getPropertyValue("--transform-origin").split(" ").map(parseFloat)) : "-",
    scroll: rect ? Math.round(list.scrollTop) : "-",
    events: takeReports(),
  }
}

show(Page)
