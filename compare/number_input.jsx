import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "./ui-sdk/packages/react/src/number-input"
import { useState } from "react"
import { partOf, report, show, takeReports } from "./page"

const formats = {
  dollars: { style: "currency", currency: "USD" },
  percent: { style: "percent" },
}

function Page({ value: first, format, refuse, vertical, points, ...options }) {
  const [value, setValue] = useState(first ?? null)
  return (
    <>
      <button data-part="before" />
      <NumberInput
        {...options}
        format={formats[format]}
        value={value}
        onValueChange={(next, details) => {
          report(`value ${next} ${details.reason}`)
          if (String(next) === refuse) details.cancel()
          else setValue(next)
        }}
        onValueCommit={(next, details) => report(`commit ${next} ${details.reason}`)}
      >
        <NumberInputGroup data-part="group">
          <NumberInputScrubArea data-part="scrub" orientation={vertical ? "vertical" : undefined} pixelsPerStep={points} />
          <NumberInputControl data-part="field" />
          <NumberInputDecrement data-part="down" />
          <NumberInputIncrement data-part="up" />
        </NumberInputGroup>
      </NumberInput>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const field = document.querySelector("[data-part=field]")
  const canStep = (part) => !document.querySelector(`[data-part=${part}]`).hasAttribute("data-disabled")
  return {
    text: field.value || "-",
    caret: field === document.activeElement && !field.readOnly ? `${field.selectionStart},${field.selectionEnd}` : "-",
    focus: partOf(document.activeElement),
    steps: ["down", "up"].filter(canStep).join(" ") || "-",
    scrubbing: document.querySelector("[data-part=scrub]").hasAttribute("data-scrubbing") ? "scrubbing" : "-",
    reports: takeReports(),
  }
}
Element.prototype.requestPointerLock = undefined
window.steps = {}
show(Page)
