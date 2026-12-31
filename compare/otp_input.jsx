import { useState } from "react"
import { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot } from "./ui-sdk/packages/react/src/otp-input"
import { partOf, report, show, takeReports } from "./page"

function Page({ value: first = "", length = 6, refuse, rtl, ...options }) {
  const [value, setValue] = useState(first)
  return (
    <>
      <button data-part="before" />
      <OTPInput
        {...options}
        data-part="code"
        maxLength={length}
        value={value}
        onValueChange={(next, details) => {
          report(`value ${next || "-"} ${details.reason}`)
          if (next === refuse) details.cancel()
          else setValue(next)
        }}
        onValueCommit={(next, details) => report(`commit ${next} ${details.reason}`)}
      >
        <OTPInputGroup>
          {Array.from({ length }, (_, index) => (
            <OTPInputSlot key={index} index={index} data-part={`slot${index}`} />
          ))}
        </OTPInputGroup>
        <OTPInputSeparator />
      </OTPInput>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const slots = [...document.querySelectorAll("[data-slot=otp-input-slot]")]
  const shown = (slot) => `${slot.textContent || "_"}${slot.hasAttribute("data-fake-caret") ? "|" : slot.hasAttribute("data-active") ? "*" : ""}`
  const focus = document.activeElement
  return {
    slots: slots.map(shown).join(" "),
    focus: focus.dataset.slot === "otp-input-control" ? "field" : partOf(focus),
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
show(Page)
