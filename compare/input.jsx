import { useState } from "react"
import { Input, InputClear, InputGroup } from "./ui-sdk/packages/react/src/input"
import { partOf, report, show, takeReports } from "./page"

function Page({ value = "", disabled, readOnly, bare }) {
  const field = (
    <Input
      data-part="field"
      defaultValue={value}
      disabled={disabled}
      readOnly={readOnly}
      onValueChange={(value, { reason }) => report(`value ${value || "-"} ${reason}`)}
    />
  )
  return (
    <div onKeyDown={(event) => event.key === "Escape" && !event.defaultPrevented && report("Escape passed on")}>
      <button data-part="before" />
      {bare ? field : (
        <InputGroup data-part="group">
          <span data-part="icon" />
          {field}
          <InputClear data-part="clear" />
        </InputGroup>
      )}
      <button data-part="after" />
    </div>
  )
}

window.snapshot = () => {
  const field = document.querySelector("[data-part=field]")
  return {
    value: field.value || "-",
    caret: field === document.activeElement && !field.readOnly ? `${field.selectionStart},${field.selectionEnd}` : "-",
    focus: partOf(document.activeElement),
    clear: document.querySelector("[data-part=clear]") ? "can clear" : "-",
    reports: takeReports(),
  }
}
window.steps = {}
show(Page)
