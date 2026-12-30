import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { partOf, show, takeSaid } from "./page.jsx"

const control = () => document.querySelector("[data-part=control]")
const form = () => document.querySelector("form")

function Page({ invalid, disabled }) {
  window.presses = 0
  window.steps = {
    problem(text) {
      control().setCustomValidity(text)
      control().dispatchEvent(new Event("input", { bubbles: true }))
    },
    submit: () => form().requestSubmit(),
    reset: () => form().reset(),
  }
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Field invalid={invalid && invalid === "true"} disabled={disabled}>
        <FieldLabel data-part="label">Name</FieldLabel>
        <FieldControl data-part="control" onClick={() => window.presses++} />
        <FieldDescription>As on your card</FieldDescription>
        <FieldError data-part="error" />
      </Field>
    </form>
  )
}

const textsOf = (ids) => (ids ?? "").split(" ").filter(Boolean).map((id) => document.getElementById(id)?.textContent)

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  error: document.querySelector("[data-part=error]")?.textContent || "-",
  heard: [control().labels[0].textContent, ...textsOf(control().getAttribute("aria-describedby"))].filter(Boolean).join(", "),
  said: takeSaid(),
  presses: window.presses,
})

show(Page)
