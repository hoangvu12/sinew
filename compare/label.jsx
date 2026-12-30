import { useState } from "react"
import { Checkbox } from "@ui-sdk/react/checkbox"
import { Label } from "@ui-sdk/react/label"
import { checkedWord, partOf, show } from "./page.jsx"

function Page() {
  const [checked, setChecked] = useState(false)
  return (
    <>
      <button data-part="before" />
      <Checkbox id="agree" data-part="control" checked={checked} onCheckedChange={setChecked} />
      <button data-part="after" />
      <Label htmlFor="agree" data-part="label">Agree</Label>
    </>
  )
}

window.snapshot = () => ({ focus: partOf(document.activeElement), checked: checkedWord("control") })

show(Page)
