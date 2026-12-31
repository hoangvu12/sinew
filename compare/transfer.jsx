import { createChange, createTransfer, definePrimitive, transferMessage } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { useState } from "react"
import { flushSync } from "react-dom"
import { frames, holdFrames } from "./frames.jsx"
import { partOf, report, show, takeReports } from "./page.jsx"

const names = { ant: "Ant", bee: "Bee", cat: "Cat", dog: "Dog", eel: "Eel", fox: "Fox", gnu: "Gnu", hen: "Hen", ibe: "Ibe", todo: "To do", doing: "Doing", done: "Done" }
const columns = ["todo", "doing", "done"]
let said = "-"
let byCode

const board = definePrimitive({
  name: "board",
  options: { value: "value", onValueChange: "callback", scroll: "boolean", group: "list", fixed: "list", limit: "number" },
  state: (options) => ({ value: options.value, moving: null }),
  sync: (options) => ({ value: options.value }),
  api: (context) => {
    const change = createChange(context)
    const transfer = createTransfer(context, {
      key: "value", draft: "moving", createAutoScroll: context.options().scroll ? undefined : false,
      set: (value, details) => change("value", value, details),
      order: () => columns,
      accepts: (key, list) => list !== "doing" || context.store.get().value.doing.filter((other) => other !== key).length < (context.options().limit ?? 9),
      disabled: (key) => (context.options().fixed ?? []).includes(key),
      group: (key) => ((context.options().group ?? []).includes(key) ? context.options().group : [key]),
      label: (key) => names[key],
      listLabel: (list) => names[list],
      message: (message) => (said = transferMessage(message)),
    })
    byCode = transfer
    return { transfer }
  },
  slots: (slot) => ({
    root: slot({ state: (state, { api }) => ({ lists: api.transfer.lists(state) }) }),
    column: slot({
      props: { value: "string" },
      attrs: () => ({ role: "listbox" }),
      bind: (el, { api, key }) => api.transfer.bindList(el, key),
    }),
    card: slot({
      props: { value: "string" },
      attrs: (state, part) => ({
        role: "option",
        tabindex: "0",
        "data-moving": part.api.transfer.moving(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { api, key }) => void api.transfer.keydown(event, key),
        pointerdown: (event, { api, key }) => api.transfer.pointerdown(event, key),
      },
      bind: (el, { api, key }) => api.transfer.bindItem(el, key),
    }),
  }),
})

const { Root, Column, Card } = createParts(board, { root: "div", column: "div", card: "div" })
const row = (list) => list.join("+") || "-"
let shown

function Page({ todo, doing, done, group, fixed, limit, refuse, hidden = [], scroll, ring }) {
  window.showsRing = ring
  if (scroll) holdFrames()
  const [value, setValue] = useState({ todo, doing: doing ?? [], done: done ?? [] })
  const without = (key) => Object.fromEntries(columns.map((list) => [list, value[list].filter((other) => other !== key)]))
  const add = (place) => {
    const [key, list] = place.split(",")
    flushSync(() => setValue({ ...value, [list]: [key, ...value[list]] }))
  }
  window.steps = {
    frames,
    remove: (key) => flushSync(() => setValue(without(key))),
    add,
    fill: (place) => (add(place), byCode.drop()),
    lift: (key) => void byCode.grab(key),
    to: (place) => byCode.moveTo(place.split(",")[0], Number(place.split(",")[1])),
    drop: () => byCode.drop(),
    cancel: () => byCode.cancel(),
    send: (place) => flushSync(() => void byCode.move(place.split(",")[0], place.split(",")[1], Number(place.split(",")[2]))),
  }
  return (
    <>
      <button data-part="before" />
      <Root
        value={value} group={group} fixed={fixed} limit={limit} scroll={scroll}
        onValueChange={(next, { reason, key, from, to, index, moved, cancel }) => {
          report(`${key} ${from} ${to} ${index} ${moved.map((one) => `${one.key}<${one.from}`).join("+")} ${reason}`)
          if (refuse) cancel()
          else setValue(next)
        }}
      >
        {({ lists }) => {
          shown = lists
          return columns.map((list) => (
            <Column key={list} value={list} data-part={list} data-scroll={scroll && list === "todo" ? "" : undefined}>
              {lists[list].filter((key) => !hidden.includes(key)).map((key) => (
                <Card key={key} value={key} data-part={key} onClick={() => report(`click ${key}`)}>{names[key]}</Card>
              ))}
            </Column>
          ))
        }}
      </Root>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const moving = columns.flatMap((list) => shown[list]).filter((key) => document.querySelector(`[data-part=${key}][data-moving]`))
  const copy = document.querySelector("[data-drag-preview]")?.getBoundingClientRect()
  const seen = {
    todo: row(shown.todo),
    doing: row(shown.doing),
    done: row(shown.done),
    moving: row(moving),
    copy: copy ? [copy.x, copy.y].map(Math.round).join(",") : "-",
    focus: copy ? "-" : partOf(document.activeElement) + (window.showsRing && document.activeElement.matches(":focus-visible") ? " ring" : ""),
    said,
    events: takeReports(),
  }
  said = "-"
  const list = document.querySelector("[data-scroll]")
  if (list) seen.offset = Math.round(list.scrollTop)
  return seen
}

show(Page)
