import { useState } from "react"
import { DateInput, DateInputSegment } from "./ui-sdk/packages/react/src/date-input"
import { TimeInput, TimeInputSegment } from "./ui-sdk/packages/react/src/time-input"
import { partOf, report, show, takeReports } from "./page"

function Page({ value: first = null, time, uk, locale, refuse, taken, ...options }) {
  const [value, setValue] = useState(first)
  const Input = time ? TimeInput : DateInput
  const Segment = time ? TimeInputSegment : DateInputSegment
  return (
    <>
      <button data-part="before" />
      <Input
        {...options}
        locale={locale ?? (uk ? "en-GB" : "en-US")}
        unavailable={taken ? [taken] : undefined}
        data-part="root"
        value={value}
        onValueChange={(next, details) => {
          report(`value ${next} ${details.reason}`)
          if (next === refuse) details.cancel()
          else setValue(next)
        }}
      >
        {({ segments }) => segments.map((segment) => <Segment key={segment.key} segment={segment} data-part={segment.key} />)}
      </Input>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const root = document.querySelector("[data-part=root]")
  const parts = [...root.querySelectorAll("[data-part]")]
  return {
    text: parts.map((part) => (part.value === undefined ? part.textContent : part.value || "_")).join(""),
    focus: partOf(document.activeElement),
    invalid: root.hasAttribute("data-invalid") ? "invalid" : "-",
    reports: takeReports(),
  }
}
window.steps = {
  paste(text) {
    const data = new DataTransfer()
    data.setData("text/plain", text)
    document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
  },
}
const RealDate = Date
globalThis.Date = class extends RealDate {
  constructor(...given) {
    super(...(given.length ? given : [2026, 11, 30, 12]))
  }
}
show(Page)
