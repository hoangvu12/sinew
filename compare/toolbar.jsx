import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import { createToolbarController, Toolbar, ToolbarButton, ToolbarInput } from "@ui-sdk/react/toolbar"
import { partOf, report, show, takeReports } from "./page.jsx"

const controller = createToolbarController()
window.steps = { focus: () => controller.focus() }

const Press = ({ name, ...props }) => <ToolbarButton {...props} data-part={name} onClick={() => report(name)} />

function Page(options) {
  return (
    <>
      <button data-part="before" />
      <Toolbar {...options} controller={controller} data-part="bar">
        <Press name="bold" />
        <Press name="italic" disabled />
        <Press name="code" disabled focusableWhenDisabled={false} />
        <SegmentedControl onValueChange={(value, { reason, source }) => report(`${value} ${reason} ${source}`)}>
          {["left", "right"].map((side) => <SegmentedControlItem key={side} value={side} data-part={side} />)}
        </SegmentedControl>
        <ToolbarInput data-part="find" defaultValue="ab" />
        <Press name="more" />
      </Toolbar>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const { activeElement } = document
  return {
    focus: partOf(activeElement),
    caret: activeElement.selectionStart ?? "-",
    checked: partOf(document.querySelector("[role=radio][data-checked]")),
    events: takeReports(),
  }
}

show(Page)
