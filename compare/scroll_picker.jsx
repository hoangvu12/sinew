import { useLayoutEffect, useRef, useState } from "react"
import { bindScrollPicker } from "@ui-sdk/core"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import { partOf, show } from "./page.jsx"

const log = []
const hours = Array.from({ length: 24 }, (_, at) => `h${at}`)

function Page({ value: start = "h9", disabledItems = [] }) {
  const [value, setValue] = useState(start)
  const list = useRef()
  window.steps = { set: setValue }
  useLayoutEffect(() => bindScrollPicker(list.current, {
    onSelect: (index, { event }) => {
      if (event.type !== "scroll") log.push(`${hours[index]} ${event.type === "keydown" ? "list-navigation" : "drag"}`)
      setValue(hours[index])
    },
  }), [])
  const change = (next, details) => {
    log.push(`${next} ${details.reason}`)
    setValue(next)
  }
  return (
    <>
      <button data-part="before" />
      <Listbox ref={list} aria-label="Hour" keepInView={false} value={value} onValueChange={change} data-part="list">
        {hours.map((hour) => <ListboxItem key={hour} value={hour} disabled={disabledItems.includes(hour)} data-part={hour}>{hour}</ListboxItem>)}
      </Listbox>
    </>
  )
}

window.snapshot = () => {
  const list = document.querySelector("[role=listbox]")
  return {
    focus: partOf(document.activeElement).replace("list", "-"),
    value: partOf(list.querySelector("[aria-selected=true]")),
    offset: list.querySelector("[data-part=h0]").style.getPropertyValue("--picker-offset"),
    events: log.join("; ") || "-",
  }
}

show(Page)
