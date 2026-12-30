import { useState } from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"

const events = []
const rounded = (numbers) => numbers.map(Math.round).join(",")
let root

function rowHeight(items, at) {
  return items === "uneven" && at % 4 === 1 ? 61 : 28
}

const bare = { position: "absolute", padding: 0, border: 0, width: 20, height: 20 }

function Page({ options, trigger, items: given, refuse }) {
  const [items, setItems] = useState(given)
  window.remove = (value) => setItems(items.filter((item) => item.value !== value))
  window.disable = (value) => setItems(items.map((item) => (item.value === value ? { ...item, disabled: true } : item)))
  const [values, setValues] = useState(options.multiple ? options.values : (options.values[0] ?? null))
  window.values = [].concat(values ?? [])
  return (
    <>
    <button id="before" style={{ ...bare, left: 0, top: 0 }} />
    <Select
      items={items}
      multiple={options.multiple}
      readOnly={options.readOnly}
      disabled={options.disabled}
      loop={options.loop}
      value={values}
      onValueChange={(next, { reason }) => {
        events.push(`value ${[].concat(next ?? []).join("+")} ${reason}`)
        if (![].concat(next ?? []).includes(refuse)) setValues(next)
      }}
      onOpenChange={(open, { reason }) => events.push(`${open ? "open" : "close"} ${reason}`)}
    >
      <SelectTrigger aria-label="Fruit" id="trigger" style={{ left: trigger[0], top: trigger[1], width: trigger[2], height: trigger[3] }}>
        <SelectValue placeholder="Pick" />
      </SelectTrigger>
      <SelectContent id="list" side={options.side} align={options.align} style={{ scrollPaddingBlock: options.scrollPadding }}>
        {items.map((item, at) => (
          <SelectItem key={item.value} value={item.value} disabled={item.disabled} data-item={item.value} style={{ height: rowHeight(options.items, at) }}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <button id="after" style={{ ...bare, left: 620, top: 460 }} />
    </>
  )
}

window.start = (props) => {
  root?.unmount()
  events.length = 0
  root = createRoot(document.getElementById("app"))
  flushSync(() => root.render(<Page {...props} />))
}

window.snapshot = () => {
  const list = document.querySelector("[role=listbox]")
  const isOpen = document.getElementById("trigger")?.getAttribute("aria-expanded") === "true"
  const pressed = document.activeElement
  const highlighted = isOpen && document.querySelector("[data-highlighted]")
  const active = pressed?.hasAttribute("data-disabled") ? highlighted : pressed
  const rect = isOpen && list ? list.getBoundingClientRect() : null
  const name = active?.dataset?.item ?? (["trigger", "before", "after"].includes(active?.id) ? active.id : active === list ? "list" : "-")
  return {
    open: isOpen ? "open" : "closed",
    focus: active?.getAttribute("aria-selected") === "true" ? `${name} chosen` : name,
    highlighted: highlighted?.dataset?.item || "-",
    values: window.values.join("+") || "-",
    popup: rect ? rounded([rect.x, rect.y, rect.width, rect.height]) : "-",
    growsFrom: rect ? rounded(getComputedStyle(list).getPropertyValue("--transform-origin").split(" ").map(parseFloat)) : "-",
    scroll: rect ? Math.round(list.scrollTop) : "-",
    events: events.splice(0).join("; ") || "-",
  }
}
