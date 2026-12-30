import { useState } from "react"
import { flushSync } from "react-dom"
import { createTokenInputController, fromText, TokenInput, TokenInputEditor, toText } from "./ui-sdk/packages/react/src/token-input"
import { report, show, takeReports, takeSaid } from "./page"

const controller = createTokenInputController()
const token = (value) => value.find((part) => typeof part === "object")

function Page({ value: first = "", refuse, trigger, ...options }) {
  const [value, setValue] = useState(() => fromText(first).map((part) => (part.type ? { ...part, data: { trigger } } : part)))
  return (
    <>
      <TokenInput
        {...options}
        controller={controller}
        value={value}
        onValueChange={(next, details) => {
          const removed = details.removed.map((gone) => ` -${gone.label}`).join("")
          report(`${details.reason}${removed}`)
          if (toText(next) === refuse) details.cancel()
          else flushSync(() => setValue(next))
        }}
      >
        <TokenInputEditor data-part="field" />
      </TokenInput>
      <button data-part="after" />
    </>
  )
}

function marked(value, selection) {
  const letters = value.flatMap((part) => (typeof part === "string" ? [...part] : [`[${part.label}${part.status === "pending" ? "…" : ""}]`]))
  if (!selection) return letters.join("") || "-"
  const { start, end } = selection
  const shown = [letters.slice(0, start), letters.slice(start, end), letters.slice(end)].map((some) => some.join(""))
  return start === end ? `${shown[0]}|${shown[2]}` : `${shown[0]}<${shown[1]}>${shown[2]}`
}

window.snapshot = () => ({
  value: marked(controller.getValue(), controller.editor.selection()),
  text: controller.getText() || "-",
  reports: takeReports(),
  said: takeSaid().split("; ").pop(),
})
window.steps = {
  paste(text) {
    const data = new DataTransfer()
    data.setData("text/plain", text)
    document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
  },
  cut: () => document.activeElement.dispatchEvent(new ClipboardEvent("cut", { clipboardData: new DataTransfer(), bubbles: true, cancelable: true })),
  insert: (text) => controller.insert(fromText(text)),
  attach(label) {
    controller.insert([{ type: "file", value: label, label, status: "pending" }])
  },
  load: (label) => controller.updateToken(token(controller.getValue()).id, { label, status: undefined }),
  remove: () => controller.removeToken(token(controller.getValue()).id),
  set: (text) => controller.setValue(fromText(text)),
  undo: () => controller.undo(),
}
show(Page)
