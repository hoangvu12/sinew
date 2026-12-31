import { useLayoutEffect, useRef, useState } from "react"
import { bindScrollPicker } from "@ui-sdk/core"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import { partOf, show } from "./page.jsx"

const log = []
const hours = Array.from({ length: 24 }, (_, at) => `h${at}`)

async function throwList() {
  const at = { bubbles: true, pointerId: 1, pointerType: "mouse", button: 0, clientX: 60 }
  const start = performance.now()
  const send = async (type, clientY, ms) => {
    const event = new PointerEvent(type, { ...at, clientY })
    Object.defineProperty(event, "timeStamp", { value: start + ms })
    document.querySelector("[data-part=h9]").dispatchEvent(event)
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  }
  await send("pointerdown", 150, 0)
  await send("pointermove", 130, 16)
  await send("pointermove", 100, 32)
  await send("pointermove", 70, 48)
  await send("pointerup", 70, 48)
}

function Page({ value: start = "h9", disabledItems = [], refuses }) {
  const [value, setValue] = useState(start)
  const list = useRef()
  window.steps = { set: setValue, throw: throwList }
  const passing = useRef(0)
  useLayoutEffect(() => bindScrollPicker(list.current, {
    onSelect: (index, { event }) => {
      passing.current = event.type === "scroll" ? passing.current + 1 : 0
      if (passing.current === 2) log.push("on the way")
      if (event.type !== "scroll") log.push(`${hours[index]} ${event.type === "keydown" ? "list-navigation" : "drag"}`)
      if (!refuses) setValue(hours[index])
    },
  }), [])
  const change = (next, details) => {
    log.push(`${next} ${details.reason}`)
    if (refuses) details.cancel()
    else setValue(next)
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
