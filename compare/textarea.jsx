import { InputClear, InputGroup } from "./ui-sdk/packages/react/src/input"
import { Textarea } from "./ui-sdk/packages/react/src/textarea"
import { createInputHistory } from "./ui-sdk/packages/core/src/foundation/text/input-history"
import { partOf, report, show, takeReports } from "./page"

const history = createInputHistory({
  entries: () => ["one", "two\nthree"],
  read: () => field().value,
  write: (value) => { field().value = value },
})

function Page({ value = "", disabled, readOnly, clears, shortcut, composes, recalls }) {
  window.composes = composes
  const field = (
    <Textarea
      data-part="field"
      autoResize
      defaultValue={value.replaceAll("/", "\n")}
      disabled={disabled}
      readOnly={readOnly}
      submitShortcut={shortcut}
      onKeyDown={recalls && ((event) => history.keydown(event.nativeEvent))}
      onSubmit={() => report("submit")}
      onValueChange={(value, { reason }) => reason !== "input-change" && report(reason)}
    />
  )
  return (
    <div>
      <button data-part="before" />
      {clears ? <InputGroup data-part="group">{field}<InputClear data-part="clear" /></InputGroup> : <div data-part="group">{field}</div>}
      <button data-part="after" />
    </div>
  )
}

const field = () => document.querySelector("[data-part=field]")

window.snapshot = () => window.composes ? { reports: takeReports() } : ({
  value: field().value.replaceAll("\n", "/") || "-",
  caret: field() === document.activeElement ? `${field().selectionStart},${field().selectionEnd}` : "-",
  focus: partOf(document.activeElement),
  height: field().offsetHeight,
  scrolled: Math.round(field().scrollTop / 16),
  reports: takeReports(),
})
window.steps = {}
show(Page)
