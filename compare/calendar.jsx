import { useState } from "react"
import {
  Calendar, CalendarDay, CalendarGrid, CalendarHeading, CalendarMonthSelect, CalendarNext, CalendarPrevious, CalendarWeekday, CalendarWeekdays, CalendarWeeks,
  CalendarYearSelect, createCalendarController,
} from "@ui-sdk/react/calendar"
import { partOf, report, show, takeReports } from "./page.jsx"

const controller = createCalendarController()
const short = (date) => date.slice(2)
const written = (value) => [value ?? []].flat().map(short).join("+") || "none"

function unavailableDates(words) {
  return words.map((word) => {
    const [kind, from, to] = word.split(":")
    if (kind === "on") return from
    if (kind === "between") return { from, to }
    if (kind === "before") return { before: from }
    if (kind === "after") return { after: from }
    return { weekday: [0, 6] }
  })
}

function Page({ values = [], unavailable = [], refuse = [], rtl, selects, months = 1, ...options }) {
  const answer = (name, wanted, details) => {
    report(`${name} ${wanted} ${details.reason}`)
    if (refuse.some((word) => `${name} ${wanted} ${details.reason}`.startsWith(word))) details.cancel()
  }
  return (
    <>
      <button data-part="before" />
      <Calendar
        today="2026-10-16" locale="en-US" controller={controller} months={months} {...options}
        defaultValue={options.mode === undefined ? values[0] : values} unavailable={unavailableDates(unavailable)}
        onValueChange={(value, details) => answer("value", written(value), details)}
        onMonthChange={(month, details) => answer("month", short(month), details)}
        onFocusedChange={(date, details) => answer("focus", short(date), details)}
        onAnchorChange={(date, details) => answer("start", date ? short(date) : "none", details)}
      >
        <CalendarPrevious data-part="previous" />
        <CalendarHeading data-part="heading" />
        <CalendarNext data-part="next" />
        {selects && <CalendarMonthSelect data-part="months" />}
        {selects && <CalendarYearSelect data-part="years" />}
        <div className="grids">
          {Array.from({ length: months }, (_, offset) => (
            <CalendarGrid key={offset} offset={offset}>
              <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
              <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} data-part={`day:${short(cell.date)}`} />}</CalendarWeeks>
            </CalendarGrid>
          ))}
        </div>
      </Calendar>
      <button data-part="after" />
    </>
  )
}

function runs(cells, matches) {
  const found = []
  let run = null
  for (const cell of cells) {
    const date = matches(cell) && cell.dataset.value ? short(cell.dataset.value) : null
    if (!date) run = null
    else if (run) run[1] = date
    else found.push((run = [date, date]))
  }
  return found.map(([from, to]) => (from === to ? from : `${from}..${to}`)).join("+") || "-"
}

function choicesOf(name) {
  const select = document.querySelector(`[data-part=${name}]`)
  const usable = [...select.options].filter((option) => !option.disabled)
  return `${select.selectedOptions[0].label} of ${usable[0].label}..${usable.at(-1).label}`
}

const headingNow = () => document.querySelector("[data-part=heading]").textContent
let lastHeading

function said() {
  const heading = headingNow()
  const isNew = heading !== lastHeading
  lastHeading = heading
  return isNew ? heading : "-"
}

window.snapshot = () => {
  const cells = [...document.querySelectorAll("tbody td")]
  const marked = (mark) => runs(cells, (cell) => mark in cell.dataset)
  const { activeElement } = document
  const heard = activeElement.dataset.value ? `${activeElement.getAttribute("aria-label")}${activeElement.getAttribute("aria-selected") === "true" ? " selected" : ""}` : "-"
  return {
    focus: `${partOf(activeElement)}${activeElement.dataset.part && activeElement.matches(":focus-visible") ? " ring" : ""}`,
    heard,
    heading: headingNow(),
    steps: ["previous", "next"].filter((name) => !document.querySelector(`[data-part=${name}]`).ariaDisabled).join("+") || "-",
    grids: [...document.querySelectorAll("table")].map((grid) => `${grid.ariaLabel} ${[...grid.querySelectorAll("th")].map((name) => name.textContent).join(" ")} ${grid.querySelectorAll("tbody tr").length}`).join("+"),
    days: marked("value"),
    outside: marked("outside"),
    today: marked("today"),
    selected: marked("selected"),
    ends: `${marked("rangeStart")} ${marked("rangeMiddle")} ${marked("rangeEnd")}`,
    preview: marked("preview"),
    disabled: marked("disabled"),
    choices: document.querySelector("[data-part=months]") ? `${choicesOf("months")}, ${choicesOf("years")}` : "-",
    said: said(),
    events: takeReports(),
  }
}

function choose(name, value) {
  const select = document.querySelector(`[data-part=${name}]`)
  select.value = value
  select.dispatchEvent(new Event("change", { bubbles: true }))
}

window.steps = {
  focus: (date) => controller.focus(date),
  next: () => controller.next(),
  select: (dates) => controller.setValue(dates ? dates.split(",") : null),
  month: (value) => choose("months", value),
  year: (value) => choose("years", value),
}

show(Page)
const { start } = window
window.start = (settings) => {
  start(settings)
  lastHeading = headingNow()
}
