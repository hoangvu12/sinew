import { useState } from "react"
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import { partOf, report, show, takeReports } from "./page.jsx"

const ways = ["left", "center", "right"]
let pressed

function Page({ values: start = [], multiple, deselectable, disable, disabled }) {
  const [values, setValues] = useState(start)
  pressed = values
  return (
    <>
      <button data-part="before" />
      <ToggleGroup
        aria-label="Align" value={values} multiple={multiple} deselectable={deselectable} disabled={disabled}
        onValueChange={(next, { reason, source }) => {
          report(`${reason} ${source}`)
          setValues(next)
        }}
      >
        {ways.map((way) => <Toggle key={way} value={way} data-part={way} aria-label={way} disabled={way === disable} />)}
      </ToggleGroup>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => ({ focus: partOf(document.activeElement), values: pressed.join("+") || "-", events: takeReports() })

show(Page)
