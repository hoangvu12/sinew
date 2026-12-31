import { useState } from "react"
import { Switch } from "@ui-sdk/react/switch"
import { checkedWord, partOf, report, show, takeReports } from "./page.jsx"

function Page({ readOnly }) {
  const [checked, setChecked] = useState(false)
  return (
    <>
      <button data-part="before" />
      <Switch
        data-part="control" aria-label="Wifi" checked={checked} readOnly={readOnly}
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
