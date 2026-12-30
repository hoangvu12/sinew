import { bindDrag, createAutoScroll } from "@ui-sdk/core"
import { useState } from "react"
import { flushSync } from "react-dom"
import { show } from "./page.jsx"

const drawn = window.requestAnimationFrame.bind(window)
let waiting = []
window.requestAnimationFrame = (run) => (/^tick/.test(run.name) ? waiting.push(run) : drawn(run))
window.cancelAnimationFrame = () => (waiting = [])
performance.now = () => 0

const rows = (count, name) => Array.from({ length: count }, (_, at) => <div key={at} data-row={`${name}${at + 1}`} />)

function Page({ edge, speed, covered }) {
  const [over, setOver] = useState("-")
  window.over = over
  window.steps = {
    frames: (count) => {
      for (let frame = 0; frame < count; frame += 1) waiting.splice(0).forEach((run) => run())
    },
  }
  const press = (event) => {
    let at
    const find = () => flushSync(() => setOver(document.elementFromPoint(at.x, at.y)?.closest("[data-row]")?.dataset.row ?? "-"))
    const scroll = createAutoScroll({ edge, speed, onScroll: find, inset: (scroller) => (scroller.dataset.part === "list" ? { top: covered } : 0) })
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
      <div data-part="board">
        <div data-part="tall" />
        <div data-part="list">{rows(12, "list")}</div>
      </div>
      <div data-part="short">{rows(4, "short")}</div>
    </>
  )
}

window.snapshot = () => ({
  ...Object.fromEntries(["board", "list", "short"].map((name) => [name, Math.round(document.querySelector(`[data-part=${name}]`).scrollTop)])),
  over: window.over,
})

show(Page)
