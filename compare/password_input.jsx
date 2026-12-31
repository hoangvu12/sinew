import { useState } from "react"
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "./ui-sdk/packages/react/src/password-input"
import { partOf, report, show, takeReports } from "./page"

function Page({ value = "", refuse, ...options }) {
  const [visible, setVisible] = useState(false)
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <button type="button" data-part="before" />
      <PasswordInput
        {...options}
        data-part="group"
        defaultValue={value}
        visible={visible}
        onValueChange={(value, details) => report(`value ${value || "-"} ${details.reason}`)}
        onVisibleChange={(next, details) => {
          report(`visible ${next} ${details.reason}`)
          if (refuse) details.cancel()
          else setVisible(next)
        }}
      >
        <span data-part="icon" />
        <PasswordInputControl data-part="field" />
        <PasswordInputToggle data-part="toggle" />
      </PasswordInput>
      <button type="button" data-part="after" />
    </form>
  )
}

window.snapshot = () => {
  const field = document.querySelector("[data-part=field]")
  return {
    value: field.value || "-",
    shown: field.type,
    caret: field === document.activeElement ? `${field.selectionStart},${field.selectionEnd}` : "-",
    focus: partOf(document.activeElement),
    reports: takeReports(),
  }
}
window.steps = { submit: () => document.querySelector("form").requestSubmit() }
show(Page)
