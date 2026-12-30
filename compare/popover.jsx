import { useState } from "react"
import { Popover, PopoverArrow, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@ui-sdk/react/popover"
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = ([left, top, width, height]) => ({ left, top, width, height })
const said = (name) => (open, { reason }) => report(`${name}${open ? "open" : "close"} ${reason}`)

function Page({ modal, openOnHover, closeDelay, side, align, trigger = [200, 160, 100, 32], empty, grouped, untitled, dismissible, initialFocus, ring }) {
  const [payload, setPayload] = useState("one")
  const [isGone, setIsGone] = useState(false)
  window.steps = { gone: () => setIsGone(true) }
  window.showsRing = ring
  return (
    <>
      <button data-part="before" style={at([0, 0, 20, 20])} />
      <Popover
        modal={modal} openOnHover={openOnHover} closeDelay={closeDelay} dismissible={dismissible}
        onOpenChange={said("")} onDismissAttempt={({ reason }) => report(`refused ${reason}`)}
        onPayloadChange={(next) => setPayload(next)}
      >
        <PopoverTrigger data-part="trigger" payload="one" shortcut="mod+i" hidden={isGone} style={at(trigger)}>One</PopoverTrigger>
        <PopoverTrigger data-part="other" payload="two" style={at([400, 160, 100, 32])}>Two</PopoverTrigger>
        <PopoverContent data-part="popup" side={side} align={align} initialFocus={initialFocus}>
          {!untitled && <PopoverTitle data-part="title" style={at([80, 44, 60, 24])}>Title</PopoverTitle>}
          {!untitled && <PopoverDescription data-part="description" style={at([80, 72, 60, 24])}>More</PopoverDescription>}
          <PopoverArrow data-part="arrow" style={{ width: 10, height: 10 }} />
          {grouped && (
            <ToggleGroup aria-label="Align">
              <Toggle value="left" data-part="left" style={at([10, 74, 20, 24])} />
              <Toggle value="right" data-part="right" style={at([40, 74, 20, 24])} />
            </ToggleGroup>
          )}
          {!empty && (
            <>
              <button data-part="first" style={at([10, 10, 60, 24])} />
              <Popover onOpenChange={said("inner ")}>
                <PopoverTrigger data-part="nest" style={at([80, 10, 60, 24])}>Nest</PopoverTrigger>
                <PopoverContent data-part="inner"><button data-part="deep" style={at([10, 10, 60, 24])} /></PopoverContent>
              </Popover>
              <PopoverClose data-part="close" style={at([10, 44, 60, 24])}>Close</PopoverClose>
            </>
          )}
        </PopoverContent>
      </Popover>
      <button data-part="after" style={at([620, 460, 20, 20])} />
      <output data-part="payload" hidden>{payload}</output>
    </>
  )
}

const shown = (name) => {
  const part = document.querySelector(`[data-part=${name}]`)
  return part?.hasAttribute("data-open") ? part.getBoundingClientRect() : null
}

const spoken = (part) => {
  const textOf = (attribute) => document.getElementById(part.getAttribute(attribute))?.textContent
  return [textOf("aria-labelledby"), part.getAttribute("role"), textOf("aria-describedby")].filter(Boolean).join(", ")
}

window.snapshot = () => {
  const [popup, inner] = [shown("popup"), shown("inner")]
  return {
    popup: popup ? rounded([popup.x, popup.y, popup.width, popup.height]) : "-",
    arrow: popup ? Math.round(parseFloat(document.querySelector("[data-part=arrow]").style.left || document.querySelector("[data-part=arrow]").style.top)) : "-",
    says: popup ? spoken(document.querySelector("[data-part=popup]")) : "-",
    inner: inner ? rounded([inner.x, inner.y, inner.width, inner.height]) : "-",
    focus: partOf(document.activeElement) + (window.showsRing && document.activeElement.matches(":focus-visible") ? " ring" : ""),
    payload: document.querySelector("[data-part=payload]").textContent,
    events: takeReports(),
  }
}

show(Page)
