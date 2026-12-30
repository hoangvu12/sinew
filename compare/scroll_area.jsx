import { createScrollAreaController, ScrollArea, ScrollAreaContent, ScrollAreaCorner, ScrollAreaScrollbar, ScrollAreaThumb, ScrollAreaViewport } from "@ui-sdk/react/scroll-area"
import { useState } from "react"
import { flushSync } from "react-dom"
import { partOf, rounded, show } from "./page.jsx"

const controller = createScrollAreaController()

function Page({ rows, wide, rtl, glides, button, mark, inner, ...options }) {
  const [count, setCount] = useState(rows)
  if (glides) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  window.isCoarse = glides
  window.steps = {
    rows: (next) => flushSync(() => setCount(Number(next))),
    start: () => controller.scrollToStart(),
    end: () => controller.scrollToEnd(),
  }
  return (
    <>
      <button data-part="before" />
      <ScrollArea {...options} controller={controller} data-part="area">
        <ScrollAreaViewport data-part="view">
          <ScrollAreaContent data-part="content">
            {inner && (
              <ScrollArea type="auto" data-part="inner">
                <ScrollAreaViewport data-part="inner-view" style={{ height: "100%" }}>
                  <ScrollAreaContent data-part="inner-content"><div style={{ height: 100 }} /></ScrollAreaContent>
                </ScrollAreaViewport>
              </ScrollArea>
            )}
            {Array.from({ length: count }, (_, row) => [
              button && row === 3 && <button key="inside" data-part="inside" />,
              mark && row === 3 && <div key="inside" data-part="inside" style={{ width: 20, height: 20 }} />,
              <div key={row} style={{ width: wide, height: 20 }} />,
            ])}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar data-part="vertical"><ScrollAreaThumb /></ScrollAreaScrollbar>
        {wide && <ScrollAreaScrollbar orientation="horizontal" data-part="horizontal"><ScrollAreaThumb /></ScrollAreaScrollbar>}
        <ScrollAreaCorner />
      </ScrollArea>
      <button data-part="after" />
    </>
  )
}


const boxOf = (element) => {
  const { x, y, width, height } = element.getBoundingClientRect()
  return rounded([x, y, width, height])
}

const barOf = (name) => {
  const bar = document.querySelector(`[data-part=${name}]`)
  if (!bar || getComputedStyle(bar).display === "none") return "-"
  const thumb = bar.firstElementChild
  const words = ["visible", "dragging"].filter((word) => bar.hasAttribute(`data-${word}`))
  return [boxOf(bar), getComputedStyle(thumb).display === "none" ? "-" : boxOf(thumb), ...words].join(" ")
}

window.snapshot = () => {
  const area = document.querySelector("[data-part=area]")
  const { x, y, width } = document.querySelector("[data-part=content]").getBoundingClientRect()
  const inside = document.querySelector("[data-part=inside], [data-part=inner-content]")
  const places = {
    content: rounded([x, y, width]),
    inside: inside ? boxOf(inside) : "-",
    vertical: barOf("vertical"),
    horizontal: barOf("horizontal"),
  }
  return {
    ...(!window.isCoarse && places),
    area: ["at-start", "at-end", "scrolling", "sticking"].filter((word) => area.hasAttribute(`data-${word}`)).join("+") || "-",
    focus: area.querySelector("[data-dragging]") ? "-" : partOf(document.activeElement),
  }
}

show(Page)
