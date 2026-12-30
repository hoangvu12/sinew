import { useState } from "react"
import { Toggle } from "@ui-sdk/react/toggle"
import { partOf, report, show, takeReports } from "./page.jsx"

function Page({ pressed: start = false, disabled, focusable }) {
  const [pressed, setPressed] = useState(start)
  return (
    <>
      <button data-part="before" />
      <Toggle
        data-part="button" aria-label="Bold" pressed={pressed} disabled={disabled} focusableWhenDisabled={focusable}
        onPressedChange={(next, { reason, source }) => {
          report(`${reason} ${source}`)
          setPressed(next)
        }}
      />
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  pressed: document.querySelector("[data-part=button]").getAttribute("aria-pressed"),
  events: takeReports(),
})

show(Page)
