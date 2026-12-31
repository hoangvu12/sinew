import "./clock.js"
import { useState } from "react"
import { createDrawerController, Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerHandle, DrawerTrigger } from "@ui-sdk/react/drawer"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = (left, top, width, height) => ({ left, top, width, height })
const point = (word) => (word === "content" ? word : Number(word))
const [outer, inner] = [createDrawerController(), createDrawerController()]

function told(name, refuses) {
  const answer = (word, details) => {
    report(`${name}${word} ${details.reason}`)
    if (refuses.includes(word)) details.cancel()
  }
  return {
    onOpenChange: (open, details) => answer(open ? "open" : "close", details),
    onSnapPointChange: (snap, details) => answer(`snap ${snap}`, details),
    onDismissAttempt: ({ reason }) => report(`${name}refused ${reason}`),
  }
}

function Page({ snaps, start, above, modal, dismissible, expandOnScroll, skip, side, size, refuses = [], popover, open, reduces }) {
  window.hasLessMotion = reduces
  const [length, setLength] = useState(size ?? 240)
  const [points, setPoints] = useState(snaps)
  const isAcross = side && side !== "top"
  const box = isAcross ? { width: length, height: "100%" } : { width: 300, height: length }
  window.steps = {
    open: () => void outer.open(),
    close: () => outer.close(),
    snap: (word) => outer.setSnapPoint(point(word)),
    size: (word) => setLength(Number(word)),
    points: (word) => setPoints(word.split(",").map(point)),
  }
  return (
    <>
      <button data-part="before" style={at(0, 0, 60, 24)} onClick={() => report("before")} />
      {popover ? (
        <Popover presentation="sheet" onOpenChange={told("", []).onOpenChange}>
          <PopoverTrigger data-part="trigger" style={at(100, 0, 60, 24)} />
          <PopoverContent data-part="popup" style={box}><button data-part="first" style={at(10, 30, 60, 24)} /></PopoverContent>
        </Popover>
      ) : (
        <Drawer controller={outer} side={side} snapPoints={points} defaultSnapPoint={start} modalAbove={above} modal={modal} dismissible={dismissible} expandOnScroll={expandOnScroll} physics={skip === false ? { skipSnapPoints: false } : undefined} defaultOpen={open} {...told("", refuses)}>
          <DrawerTrigger data-part="trigger" style={at(100, 0, 60, 24)} />
          <DrawerBackdrop data-part="backdrop" />
          <DrawerContent data-part="popup" style={box}>
            <DrawerHandle data-part="handle" style={at(100, 0, 100, 20)} />
            <button data-part="first" style={at(10, 30, 60, 24)} onClick={() => report("first")} />
            <DrawerClose data-part="close" style={at(80, 30, 60, 24)} />
            <div data-part="list" style={at(10, 70, 200, 100)}><div /></div>
            <Drawer controller={inner} {...told("inner ", [])}>
              <DrawerTrigger data-part="nest" style={at(150, 30, 60, 24)} />
              <DrawerContent data-part="inner" style={{ width: 200, height: 100 }}><button data-part="deep" style={at(10, 30, 60, 24)} /></DrawerContent>
            </Drawer>
          </DrawerContent>
        </Drawer>
      )}
    </>
  )
}

const shown = (name) => {
  const part = document.querySelector(`[data-part=${name}]`)
  const { x, y, width, height } = part?.getBoundingClientRect() ?? {}
  return width ? rounded([x, y, width, height]) : "-"
}

const share = (part, name) => Math.round(Number(getComputedStyle(part).getPropertyValue(name)) * 25)

window.snapshot = () => {
  const popup = document.querySelector("[data-part=popup]")
  const words = ["open", "expanded", "dragging", "interactive"].filter((word) => popup?.hasAttribute(`data-${word}`))
  const backdrop = document.querySelector("[data-part=backdrop]")
  return {
    popup: shown("popup"),
    snap: popup?.dataset.snapPoint ?? "-",
    words: words.join(" ") || "-",
    opacity: popup ? Math.round(Number(getComputedStyle(popup).opacity) * 100) : "-",
    shares: popup && shown("popup") !== "-" ? ["--drawer-progress", "--drawer-expand", "--drawer-stack"].map((name) => share(popup, name)).concat(backdrop ? share(backdrop, "opacity") : 0).join(",") : "-",
    inner: shown("inner"),
    focus: partOf(document.activeElement),
    events: takeReports(),
  }
}

show(Page)
