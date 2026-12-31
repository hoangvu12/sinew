import { useState } from "react"
import { flushSync } from "react-dom"
import {
  createFileInputController,
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  relativePath,
} from "./ui-sdk/packages/react/src/file-input"
import { partOf, report, show, takeReports, takeSaid } from "./page"

const types = { png: "image/png", jpg: "image/jpeg", pdf: "application/pdf", txt: "text/plain" }
const controller = createFileInputController()
let chosen = ""
let over = null
let copied = null

function fileOf(text) {
  const [name, size = "10"] = text.split(":")
  return new File([new Uint8Array(Number(size))], name, { type: types[name.split(".").pop()] ?? "" })
}
const filesOf = (text) => (text ? text.split(",").map(fileOf) : [])

HTMLInputElement.prototype.click = function () {
  report(`opens ${this.webkitdirectory ? "a folder" : this.multiple ? "for many" : "for one"} ${this.accept || "any"}`)
  if (!chosen) return
  this.files = transfer(filesOf(chosen)).files
  this.dispatchEvent(new Event("change", { bubbles: true }))
}

function transfer(files) {
  const data = new DataTransfer()
  files.forEach((file) => data.items.add(file))
  return data
}

const names = (files) => files.map(relativePath).join(",")

function Page({ files = "", nested, whole, refuse, unique, quiet, paste, after = [], ...options }) {
  const [value, setValue] = useState(() => filesOf(files))
  return (
    <>
      <button data-part="before" />
      <FileInput
        {...options}
        controller={controller}
        value={value}
        defaultValue={value}
        announcement={quiet && (({ added }) => (added.length ? "Thanks" : null))}
        validate={unique && ((file, { accepted }) => ([...controller.getValue(), ...accepted].some((other) => other.name === file.name) ? "duplicate" : null))}
        onValueChange={(next, details) => {
          report(`${details.reason} ${details.reason === "remove-press" && details.source === "programmatic" ? "mouse" : details.source}${details.added.map((file) => ` +${file.name}`).join("")}${details.removed.map((file) => ` -${file.name}`).join("")}`)
          if (names(next) === refuse) details.cancel()
          else flushSync(() => setValue(next))
        }}
        onReject={(rejected) => report(rejected.map(({ file, reasons }) => `no ${file.name} ${reasons.join("+")}`).join(", "))}
      >
        <FileInputDropzone data-part="zone" target={whole ? "document" : undefined} pasteTarget={paste && (() => document.querySelector("[data-part=field]"))}>
          <FileInputTrigger data-part="trigger" />
          {nested && (
            <FileInput disabled={nested === "disabled"} onValueChange={(next) => report(`inner ${names(next)}`)}>
              <FileInputDropzone data-part="inner" />
            </FileInput>
          )}
        </FileInputDropzone>
        <FileInputList data-part="list">
          <FileInputItem>
            {({ file, index }) => (
              <div data-part={`item${index}`}>
                <FileInputItemRemove data-part={`remove${index}`} />
              </div>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
      <input data-part="field" />
      <button data-part="after" />
    </>
  )
}

const zoneOf = (name) => document.querySelector(`[data-part=${name}]`)
function dragWord(name) {
  const zone = zoneOf(name)
  return !zone ? "-" : zone.hasAttribute("data-drag-reject") ? "reject" : zone.hasAttribute("data-drag-accept") ? "accept" : "-"
}

function focusWord() {
  const active = document.activeElement
  const item = active !== document.body && active.querySelector("[data-part^=item]")
  return item ? item.dataset.part : partOf(active)
}

window.snapshot = () => ({
  files: names(controller.getValue()) || "-",
  focus: focusWord(),
  drag: `${dragWord("zone")},${dragWord("inner")}`,
  reports: takeReports(),
  said: takeSaid(),
})

function send(type, target, data, relatedTarget = null) {
  target.dispatchEvent(new DragEvent(type, { dataTransfer: data, relatedTarget, bubbles: true, cancelable: true }))
}

window.addEventListener(
  "paste",
  (event) => {
    if (!event.isTrusted) return
    event.stopImmediatePropagation()
    event.preventDefault()
    event.target.dispatchEvent(new ClipboardEvent("paste", { clipboardData: copied, bubbles: true, cancelable: true }))
  },
  true,
)

window.steps = {
  chooses: (text) => void (chosen = text),
  drag(text) {
    const [name, files] = text.split(" ")
    const target = zoneOf(name) ?? document.body
    const data = transfer(filesOf(files))
    if (over?.target === target) steps.leave()
    send("dragenter", target, data, over?.target)
    if (over) send("dragleave", over.target, over.data, target)
    send("dragover", target, data)
    over = { target, data }
  },
  leave() {
    send("dragleave", over.target, over.data)
    over = null
  },
  drop() {
    send("drop", over.target, over.data)
    over = null
  },
  copy(text) {
    const [kind, files] = text.split(" ")
    const data = transfer(filesOf(files))
    if (kind === "cells") {
      data.setData("text/plain", "1 2")
      data.setData("text/html", "<table><td>1<td>2</table>")
    }
    copied = data
  },
  add: (text) => void controller.addFiles(filesOf(text)),
  set: (text) => void controller.setValue(filesOf(text)),
  turn: () => void controller.setValue([...controller.getValue()].reverse()),
  take: () => void controller.removeFile(controller.getValue()[0]),
  open: () => void controller.open(),
}
show(Page)
