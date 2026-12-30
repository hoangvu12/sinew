import { useState } from "react"
import { Switch } from "@ui-sdk/react/switch"
import { checkedWord, partOf, report, show, takeReports } from "./page.jsx"

function Page({ checked: start = false, disabled, readOnly }) {
  const [checked, setChecked] = useState(start)
  return (
    <>
      <button data-part="before" />
      <Switch
        data-part="control" aria-label="Wifi" checked={checked} disabled={disabled} readOnly={readOnly}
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
