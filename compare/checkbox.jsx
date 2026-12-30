import { useState } from "react"
import { Checkbox } from "@ui-sdk/react/checkbox"
import { checkedWord, partOf, report, show, takeReports } from "./page.jsx"

function Page({ checked: start, disabled, readOnly }) {
  const [checked, setChecked] = useState(start === "indeterminate" ? start : start === "true")
  return (
    <>
      <button data-part="before" />
      <Checkbox
        data-part="control" aria-label="Fruit" checked={checked} disabled={disabled} readOnly={readOnly}
        onCheckedChange={(next, { reason, source }) => {
          report(`${next} ${reason} ${source}`)
          setChecked(next)
        }}
      />
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  checked: checkedWord("control"),
  events: takeReports(),
})

show(Page)
