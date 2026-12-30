import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const sizes = ["small", "medium", "large", "huge"]

function Page({ segmented, ...options }) {
  const Group = segmented ? SegmentedControl : RadioGroup
  const Item = segmented ? SegmentedControlItem : Radio
  return (
    <>
      <button data-part="before" />
      <Group {...options} data-part="group" onValueChange={(value, { reason, source }) => report(`${value} ${reason} ${source}`)}>
        {sizes.map((size) => <Item key={size} value={size} disabled={size === "large"} data-part={size} />)}
        {segmented && <SegmentedControlIndicator />}
      </Group>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const checked = document.querySelector("[role=radio][data-checked]")
  const indicator = document.querySelector("[role=presentation]")
  const side = (name) => parseFloat(indicator?.style.getPropertyValue(`--segmented-control-indicator-${name}`)) || 0
  return {
    focus: partOf(document.activeElement),
    checked: partOf(checked),
    direction: indicator?.dataset.activationDirection ?? "-",
    indicator: rounded(["left", "top", "width", "height"].map(side)),
    events: takeReports(),
  }
}

show(Page)
