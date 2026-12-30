import { useState } from "react"
import { createUndoStack } from "@ui-sdk/core"
import { show } from "./page.jsx"

let text = ""
let stack

function Page({ limit = 100 }) {
  const [, draw] = useState(0)
  stack ??= createUndoStack("", { limit })
  const put = (next) => {
    text = next ?? text
    draw((count) => count + 1)
  }
  const edit = (next, group) => {
    stack.record(next, { group })
    put(next)
  }
  window.steps = {
    rename(mark) {
      stack.map((state) => state.replaceAll("*", mark))
      put(text.replaceAll("*", mark))
    },
    restart(next) {
      stack.reset(next)
      put(next)
    },
  }
  const onKeyDown = (event) => {
    if (event.ctrlKey && event.key === "z") put(stack.undo())
    else if (event.ctrlKey && event.key === "y") put(stack.redo())
    else if (event.key === "Backspace") edit(text.slice(0, -1), "delete")
    else if (event.key === "Home") stack.seal()
    else if (event.key.length === 1 && !event.ctrlKey) edit(text + event.key, "insert")
  }
  return (
    <>
      <button data-part="pad" onKeyDown={onKeyDown} />
      <button data-part="stamp" onClick={() => edit(`${text}*`)} />
    </>
  )
}

window.snapshot = () => ({ text: text || "-", undo: stack.canUndo() ? "can undo" : "-", redo: stack.canRedo() ? "can redo" : "-" })

show(Page)
