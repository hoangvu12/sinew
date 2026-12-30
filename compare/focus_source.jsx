import { isFocusFromKeyboard } from "@ui-sdk/core"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@ui-sdk/react/select"
import { partOf, show } from "./page.jsx"

let isFromKeyboard = false
isFocusFromKeyboard()
document.addEventListener("focusin", () => (isFromKeyboard = isFocusFromKeyboard()))

function Page() {
  return (
    <>
      <button data-part="before" />
      <Select items={[{ value: "apple", label: "Apple" }]}>
        <SelectTrigger aria-label="Fruit" data-part="trigger" />
        <SelectContent>
          <SelectItem value="apple" data-part="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => ({ focus: partOf(document.activeElement), source: isFromKeyboard ? "keyboard" : "-" })

show(Page)
