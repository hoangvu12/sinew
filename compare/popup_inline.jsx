import { useEffect, useState } from "react"
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTrigger } from "@ui-sdk/react/dialog"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = ([left, top, width, height]) => ({ left, top, width, height })
const said = (name) => (open, { reason }) => report(`${name}${open ? "open" : "close"} ${reason}`)
const presses = []
const pressed = (name) => () => presses.push(name)

function Page({ modal, stays, scrolls, exits }) {
  const [isGone, setIsGone] = useState(false)
  window.steps = { gone: () => setIsGone(true) }
  useEffect(() => window.addEventListener("keydown", (event) => event.key === "Escape" && !event.defaultPrevented && report("page escape")), [])
  return (
    <>
      <button data-part="before" onClick={pressed("before")} style={at([0, 0, 20, 20])} />
      <Popover onOpenChange={said("panel ")}>
        <PopoverContent data-part="panel" inline style={at([10, 380, 80, 60])}>
          <button data-part="write" style={at([10, 10, 60, 16])} />
          <PopoverClose data-part="send" style={at([10, 34, 60, 16])}>Send</PopoverClose>
        </PopoverContent>
        {!isGone && <PopoverTrigger data-part="feedback" style={at([10, 450, 80, 24])}>Feedback</PopoverTrigger>}
      </Popover>
      <div data-frame="" data-exits={exits}>
        <div style={{ position: "relative", height: scrolls ? 600 : 320 }}>
          <Dialog modal={modal} closeOnOutsidePress={!stays} onOpenChange={said("")}>
            <DialogTrigger data-part="trigger" style={at([20, 20, 80, 24])}>Delete</DialogTrigger>
            <button data-part="under" onClick={pressed("under")} style={at([20, 60, 80, 24])} />
            <DialogBackdrop data-part="backdrop" style={{ inset: 0 }} />
            <DialogContent data-part="popup" inline style={at([200, 100, 200, 120])}>
              <button data-part="first" style={at([10, 10, 60, 24])} />
              <Popover onOpenChange={said("inner ")}>
                <PopoverTrigger data-part="nest" style={at([80, 90, 60, 24])}>Nest</PopoverTrigger>
                <PopoverContent data-part="inner"><button data-part="deep" style={at([10, 10, 60, 24])} /></PopoverContent>
              </Popover>
              <DialogClose data-part="close" style={at([10, 44, 60, 24])}>Close</DialogClose>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <button data-part="after" onClick={pressed("after")} style={at([620, 460, 20, 20])} />
    </>
  )
}

const place = (name) => {
  const part = document.querySelector(`[data-part=${name}]`)
  if (!part || part.hidden) return "-"
  const { x, y, width, height } = part.getBoundingClientRect()
  return rounded([x, y, width, height]) + (part.hasAttribute("data-open") ? "" : " leaving")
}

const nameOf = (part) => {
  if (!part || part.hidden) return "-"
  return document.getElementById(part.getAttribute("aria-labelledby"))?.textContent ?? part.getAttribute("role")
}

window.snapshot = () => ({
  popup: place("popup"),
  backdrop: place("backdrop"),
  inner: document.querySelector("[data-part=inner]")?.hasAttribute("data-open") ? "open" : "-",
  panel: place("panel"),
  named: nameOf(document.querySelector("[data-part=panel]")),
  focus: partOf(document.activeElement),
  pressed: presses.splice(0).join("; ") || "-",
  events: takeReports(),
})

show(Page)
