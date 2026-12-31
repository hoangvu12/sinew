import { useState } from "react"
import {
  CalendarDay, CalendarGrid, CalendarHeading, CalendarNext, CalendarPrevious, CalendarWeekday, CalendarWeekdays, CalendarWeeks, createDatePickerController,
  DatePicker, DatePickerClear, DatePickerContent, DatePickerHint, DatePickerInput, DatePickerPreset, DatePickerTrigger,
} from "@ui-sdk/react/date-picker"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const controller = createDatePickerController()
let isGiving = false
const short = (date) => date.slice(2)
const written = (value) => [value ?? []].flat().map(short).join("+") || "none"

function Page({ values = [], refuse = [], months = 1, mode, untriggered, ...options }) {
  const [isGone, setIsGone] = useState(false)
  window.steps.gone = () => setIsGone(true)
  const isRange = mode === "range"
  const answer = (name, wanted, details) => {
    if (isGiving) return
    report([name, wanted, details.reason].filter(Boolean).join(" "))
    if (refuse.includes(name)) details.cancel()
  }
  const preset = isRange ? ["2026-10-10", "2026-10-16"] : "2026-12-25"
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <button type="button" data-part="before" />
      <DatePicker
        today="2026-10-16" locale="en-US" controller={controller} mode={mode} months={months} name="due" {...options}
        defaultValue={isRange ? (values.length ? values : null) : values[0]}
        onValueChange={(value, details) => answer("value", written(value), details)}
        onMonthChange={(month, details) => answer("month", short(month), details)}
        onOpenChange={(open, details) => answer(open ? "open" : "close", "", details)}
      >
        {!isGone && <DatePickerInput data-part="field" />}
        {isRange && <DatePickerInput end data-part="end" />}
        <DatePickerClear data-part="clear" />
        {!untriggered && <DatePickerTrigger data-part="trigger" />}
        <DatePickerHint data-part="hint" />
        <DatePickerContent data-part="popup">
          <CalendarPrevious data-part="previous" />
          <CalendarHeading data-part="heading" />
          <CalendarNext data-part="next" />
          <DatePickerPreset value={preset} data-part="preset" />
          <div className="grids">
            {Array.from({ length: months }, (_, offset) => (
              <CalendarGrid key={offset} offset={offset}>
                <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
                <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} data-part={`day:${short(cell.date)}`} />}</CalendarWeeks>
              </CalendarGrid>
            ))}
          </div>
        </DatePickerContent>
      </DatePicker>
      <button type="button" data-part="after" />
    </form>
  )
}

const part = (name) => document.querySelector(`[data-part=${name}]`)

function fieldWord(name) {
  const field = part(name)
  if (!field) return "-"
  return [field.value || "empty", field.ariaInvalid === "true" && "wrong", field.disabled && "disabled"].filter(Boolean).join(" ")
}

function marked() {
  const found = [...document.querySelectorAll("tbody td")].filter((cell) => "selected" in cell.dataset && !("outside" in cell.dataset)).map((cell) => short(cell.dataset.value))
  return found.length > 1 ? `${found[0]}..${found.at(-1)}` : (found[0] ?? "none")
}

window.snapshot = () => {
  const popup = part("popup")
  const isOpen = popup?.hasAttribute("data-open")
  const box = isOpen && popup.getBoundingClientRect()
  const { activeElement } = document
  return {
    focus: `${partOf(activeElement)}${activeElement.dataset.part?.match(/day|trigger|clear/) && activeElement.matches(":focus-visible") ? " ring" : ""}`,
    field: fieldWord("field"),
    end: fieldWord("end"),
    hint: part("hint").textContent,
    trigger: part("trigger") ? `${part("trigger").ariaLabel}${part("trigger").disabled ? " disabled" : ""}` : "-",
    popup: isOpen ? `${popup.ariaLabel} ${rounded([box.x, box.y, box.width, box.height])}` : "-",
    month: isOpen ? part("heading").textContent : "-",
    marked: isOpen ? marked() : "-",
    preset: isOpen ? `${part("preset").ariaPressed === "true" ? "chosen" : "not chosen"}${part("preset").disabled ? " disabled" : ""}` : "-",
    clear: `${"empty" in part("clear").dataset ? "nothing to clear" : "can clear"}${part("clear").disabled ? " disabled" : ""}`,
    events: takeReports(),
  }
}

const datesIn = (text) => (text ? (text.includes(",") ? text.split(",") : text) : null)

window.steps = {
  give: (dates) => {
    isGiving = true
    controller.setValue(datesIn(dates))
    isGiving = false
  },
  select: (dates) => controller.setValue(datesIn(dates)),
  send: () => document.forms[0].requestSubmit(),
  reset: () => document.forms[0].reset(),
}

show(Page)
