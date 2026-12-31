import { useLayoutEffect, useMemo, useReducer, useRef, useState } from "react"
import { createStickToBottom, createVirtualizer } from "@ui-sdk/core"
import { partOf, report, show, takeReports } from "./page.jsx"

const heightOf = (row) => 30 + ((((row * 7) % 5) + 5) % 5) * 10
const first = (count) => Array.from({ length: count }, (_, at) => at)
let log, moves

function useRows(settings) {
  const [rows, setRows] = useState(() => first(Number(settings.count ?? 100)))
  const [tall, setTall] = useState([])
  window.steps = {
    add: (count) => setRows((rows) => [...rows, ...first(Number(count)).map((at) => Math.max(...rows) + 1 + at)]),
    before: (count) => setRows((rows) => [...first(Number(count)).map((at) => Math.min(...rows) - Number(count) + at), ...rows]),
    take: (row) => setRows((rows) => rows.filter((other) => other !== Number(row))),
    grow: (row) => setTall((tall) => [...tall, Number(row)]),
  }
  const draw = (row, props) => <button key={row} data-part={String(row)} {...props} style={{ ...props?.style, height: heightOf(row) + (tall.includes(row) ? 50 : 0) }} />
  return [rows, draw]
}

function Log(settings) {
  const [rows, draw] = useRows(settings)
  const ref = useRef()
  log = useMemo(createStickToBottom, [])
  useLayoutEffect(() => log.connect(ref.current), [])
  Object.assign(window.steps, {
    show: (what) => {
      log.release()
      ref.current.querySelector(`[data-part="${what.split(" ")[0]}"]`).scrollIntoView({ block: what.split(" ")[1] })
    },
    let_go: () => log.release(), bottom: (way) => log.scrollToBottom({ behavior: way || undefined }),
  })
  return <div data-part="list" ref={ref}>{rows.map((row) => draw(row))}</div>
}

function List(settings) {
  const [rows, draw] = useRows(settings)
  const [, render] = useReducer((turn) => turn + 1, 0)
  const ref = useRef()
  const latest = useRef(rows)
  latest.current = rows
  const [focused, setFocused] = useState(-1)
  const kept = useRef()
  kept.current = focused
  const list = useMemo(() => createVirtualizer({
    count: () => latest.current.length,
    estimate: () => 50,
    key: (at) => String(latest.current[at]),
    keep: () => [latest.current.indexOf(kept.current)].filter((at) => at >= 0),
    onEnd: () => report(`more after ${latest.current.length}`),
  }), [])
  useLayoutEffect(() => list.subscribe(render), [])
  useLayoutEffect(() => list.connect(ref.current), [])
  useLayoutEffect(() => list.refresh(), [rows])
  Object.assign(window.steps, { show: (what) => list.scrollToIndex(rows.indexOf(Number(what.split(" ")[0])), { align: what.split(" ")[1] }) })
  return (
    <div data-part="list" ref={ref} onFocus={(event) => setFocused(Number(partOf(event.target)))}>
      <div style={{ position: "relative", height: list.size() }}>
        {list.items().map(({ index, start }) => draw(rows[index], { ref: (el) => list.measure(index, el), style: { position: "absolute", top: start } }))}
      </div>
    </div>
  )
}

window.snapshot = () => {
  const list = document.querySelector("[data-part=list]")
  const box = list.getBoundingClientRect()
  const shown = [...list.querySelectorAll("button")]
    .map((row) => [Number(partOf(row)), row.getBoundingClientRect()])
    .filter(([, rect]) => rect.bottom > box.top + 0.5 && rect.top < box.bottom - 0.5)
    .sort((a, b) => a[1].top - b[1].top)
  const { following, atBottom, unseen } = log?.get() ?? {}
  return {
    focus: partOf(document.activeElement),
    shown: shown.length && !moves ? `${shown[0][0]} at ${Math.round(shown[0][1].top - box.top)} to ${shown.at(-1)[0]}` : "-",
    state: [following && "following", atBottom && "bottom", unseen && "unseen"].filter(Boolean).join("+") || "-",
    events: takeReports(),
  }
}

show((settings) => {
  moves = settings.moves
  return settings.log ? <Log {...settings} /> : <List {...settings} />
})
