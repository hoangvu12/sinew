import { createChange, createTreeReorder, definePrimitive, subtreeEnd, treeReorderMessage } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { flushSync } from "react-dom"
import { frames, holdFrames } from "./frames.jsx"
import { partOf, report, show, takeReports } from "./page.jsx"

const nameOf = (key) => key[0].toUpperCase() + key.slice(1)
const rowsOf = (words) => words.map((word) => ({ key: word.slice(0, -1), depth: Number(word.at(-1)) }))
const wordsOf = (rows) => rows.map((row) => `${row.key}${row.depth}`).join("+")
let said = "-"
let byCode

const outline = definePrimitive({
  name: "outline",
  options: { value: "value", onValueChange: "callback", scroll: "boolean", fixed: "list", deepest: "number" },
  state: (options) => ({ value: options.value, moving: null }),
  sync: (options) => ({ value: options.value }),
  api: (context) => {
    const change = createChange(context)
    const tree = createTreeReorder(context, {
      key: "value", draft: "moving", preview: true, createAutoScroll: context.options().scroll ? undefined : false,
      set: (value, details) => change("value", value, details),
      indent: () => 20,
      maxDepth: () => context.options().deepest,
      disabled: (key) => (context.options().fixed ?? []).includes(key),
      label: nameOf,
      message: (message) => (said = treeReorderMessage(message)),
    })
    byCode = tree
    return { tree }
  },
  slots: (slot) => ({
    root: slot({ state: (state, { api }) => ({ rows: api.tree.rows(state) }), attrs: () => ({ role: "tree" }) }),
    row: slot({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "treeitem",
        tabindex: "0",
        "data-moving": part.api.tree.moving(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { api, key }) => void api.tree.keydown(event, key),
        pointerdown: (event, { api, key }) => api.tree.pointerdown(event, key),
      },
      bind: (el, { api, key }) => api.tree.bind(el, key),
    }),
  }),
})

const { Root, Row } = createParts(outline, { root: "div", row: "div" })
let shown

function Page({ rows: start, fixed, deepest, closed = [], refuse, scroll }) {
  if (scroll) holdFrames()
  const [value, setValue] = useState(() => rowsOf(start))
  const hidden = (rows) => new Set(closed.flatMap((key) => {
    const at = rows.findIndex((row) => row.key === key)
    return rows.slice(at + 1, subtreeEnd(rows, at)).map((row) => row.key)
  }))
  window.steps = {
    frames,
    become: (words) => flushSync(() => setValue(rowsOf(words.split(",")))),
    lift: (key) => void byCode.grab(key),
    to: (place) => byCode.place(...place.split(",").map(Number)),
    drop: () => byCode.drop(),
    cancel: () => byCode.cancel(),
    send: (place) => void byCode.move(place.split(",")[0], place.split(",")[1] || null, Number(place.split(",")[2])),
  }
  return (
    <>
      <button data-part="before" />
      <Root
        value={value} fixed={fixed} deepest={deepest} scroll={scroll} data-scroll={scroll ? "" : undefined}
        onValueChange={(next, { reason, key, parent, index, cancel }) => {
          report(`${key} ${parent ?? "top"} ${index} ${reason}`)
          if (refuse) cancel()
          else setValue(next)
        }}
      >
        {({ rows }) => {
          shown = rows
          const under = hidden(rows)
          return rows.filter((row) => !under.has(row.key)).map((row) => (
            <Row key={row.key} value={row.key} data-part={row.key} onClick={() => report(`click ${row.key}`)}>{nameOf(row.key)}</Row>
          ))
        }}
      </Root>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const moving = [...document.querySelectorAll("[data-moving]")].map((row) => row.dataset.part)
  const copy = document.querySelector("[data-drag-preview]")?.getBoundingClientRect()
  const seen = {
    rows: wordsOf(shown),
    moving: moving.join("+") || "-",
    copy: copy ? [copy.x, copy.y].map(Math.round).join(",") : "-",
    focus: partOf(document.activeElement),
    said,
    events: takeReports(),
  }
  said = "-"
  const list = document.querySelector("[data-scroll]")
  if (list) seen.offset = Math.round(list.scrollTop)
  return seen
}

show(Page)
