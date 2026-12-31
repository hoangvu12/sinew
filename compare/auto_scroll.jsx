import { bindDrag, createAutoScroll } from "@ui-sdk/core"
import { useState } from "react"
import { flushSync } from "react-dom"
import { frames, holdFrames } from "./frames.jsx"
import { show } from "./page.jsx"

holdFrames()

const rows = (count, name) => Array.from({ length: count }, (_, at) => <div key={at} data-row={`${name}${at + 1}`} />)

function Page({ edge, speed, covered, columns }) {
  const [over, setOver] = useState("-")
  window.over = over
  window.steps = { frames }
  const press = (event) => {
    let at
    const find = () => flushSync(() => setOver(document.elementFromPoint(at.x, at.y)?.closest("[data-row]")?.dataset.row ?? "-"))
    const scroll = createAutoScroll({ edge, speed, onScroll: find, inset: (scroller) => ({ list: { top: covered }, columns: { left: covered } })[scroller.dataset.part] })
    bindDrag(event.currentTarget, event.nativeEvent, {
      onMove: ({ x, y }) => {
        at = { x, y }
        scroll.update(x, y)
        find()
      },
      onEnd: () => {
        scroll.stop()
        setOver("-")
      },
    })
  }
  return (
    <>
      <div data-part="grip" onPointerDown={press} />
      <div data-part="header" />
      <div data-part="short">{rows(4, "short")}</div>
      {columns && (
        <div data-part="columns">
          <div data-part="wide" />
          <div data-part="column">{rows(12, "column")}</div>
        </div>
      )}
      <div data-part="board" hidden={columns}>
        <div data-part="tall" />
        <div data-part="list">{rows(12, "list")}</div>
      </div>
    </>
  )
}

window.snapshot = () => ({
  ...Object.fromEntries(["board", "list", "short"].map((name) => [name, Math.round(document.querySelector(`[data-part=${name}]`).scrollTop)])),
  columns: document.querySelector("[data-part=columns]")?.scrollLeft ?? "-",
  column: document.querySelector("[data-part=column]")?.scrollTop ?? "-",
  over: window.over,
})

show(Page)
