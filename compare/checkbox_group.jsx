import { useState } from "react"
import { Checkbox, CheckboxGroup } from "@ui-sdk/react/checkbox"
import { checkedWord, report, show, takeReports } from "./page.jsx"

const fruits = ["apple", "banana", "cherry"]
let checked

function Page({ values: start = [], disable, disabled, readOnly }) {
  const [values, setValues] = useState(start)
  checked = values
  return (
    <CheckboxGroup
      aria-label="Fruit" value={values} disabled={disabled} readOnly={readOnly}
      onValueChange={(next, { reason, source }) => {
        report(`${reason} ${source}`)
        setValues(next)
      }}
    >
      <Checkbox parent data-part="parent" aria-label="All" />
      {fruits.map((fruit) => <Checkbox key={fruit} value={fruit} data-part={fruit} aria-label={fruit} disabled={fruit === disable} />)}
    </CheckboxGroup>
  )
}

window.snapshot = () => ({
  parent: checkedWord("parent"),
  values: checked.join("+") || "-",
  events: takeReports(),
})

show(Page)
