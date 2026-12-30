import { Button } from "@ui-sdk/react/button"
import { partOf, report, show, takeReports, takeSaid } from "./page.jsx"

let state

function Page({ disabled, focusable, slow, says }) {
  const press = (_, { source }) => {
    report(source)
    if (slow) return new Promise((finish, fail) => (window.steps = { finish, fail }))
  }
  return (
    <>
      <button data-part="before" />
      <Button
        data-part="button" disabled={disabled} focusableWhenDisabled={focusable} pendingAnnouncement={says} onClick={press}
        render={(props, now) => ((state = now), (<button {...props} />))}
      />
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  state: state.disabled ? "disabled" : state.pending ? "pending" : "-",
  error: state.error ?? "-",
  presses: takeReports(),
  said: takeSaid(),
})

show(Page)
