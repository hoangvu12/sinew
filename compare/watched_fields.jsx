import { useState } from "react"
import { createAgent } from "@ui-sdk/react/agent"
import { Button } from "@ui-sdk/react/button"
import { Calendar, CalendarDay, CalendarGrid, CalendarNext, CalendarWeekday, CalendarWeekdays, CalendarWeeks } from "@ui-sdk/react/calendar"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import { NumberInput, NumberInputControl, NumberInputGroup, NumberInputIncrement } from "@ui-sdk/react/number-input"
import { observe } from "@ui-sdk/react/observe"
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@ui-sdk/react/otp-input"
import { PasswordInput, PasswordInputControl } from "@ui-sdk/react/password-input"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { Textarea } from "./ui-sdk/packages/react/src/textarea"
import { show } from "./page.jsx"

const written = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" })
const isDate = (value) => /^\d{4}-\d\d-\d\d$/.test(value)
const long = (date) => written.format(new Date(date))
const iso = (text) => new Date(`${text} UTC`).toISOString().slice(0, 10)

function Page({ range }) {
  const [title, setTitle] = useState("Trip")
  return (
    <>
      <NumberInput defaultValue={5} min={0} format={{ style: "currency", currency: "USD" }}>
        <NumberInputGroup>
          <NumberInputControl aria-label="Price" data-part="price" />
          <NumberInputIncrement data-part="up" />
        </NumberInputGroup>
      </NumberInput>
      <PasswordInput><PasswordInputControl aria-label="Password" data-part="password" /></PasswordInput>
      <OTPInput aria-label="Code" maxLength={4} data-part="code">
        <OTPInputGroup>{[0, 1, 2, 3].map((index) => <OTPInputSlot key={index} index={index} />)}</OTPInputGroup>
      </OTPInput>
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input data-part="email" />
        <FieldDescription>We write once a month</FieldDescription>
      </Field>
      <Textarea aria-label="Note" data-part="note" submitShortcut="enter" onSubmit={() => told.push("sent")} />
      <Calendar aria-label="Day" today="2026-10-16" locale="en-US" mode={range ? "range" : undefined} defaultValue={range ? undefined : "2026-10-16"}>
        <CalendarNext data-part="next" />
        <CalendarGrid>
          <CalendarWeekdays>{(index) => <CalendarWeekday index={index} />}</CalendarWeekdays>
          <CalendarWeeks>{(cell) => <CalendarDay value={cell.date} data-part={`day:${cell.date.slice(2)}`} />}</CalendarWeeks>
        </CalendarGrid>
      </Calendar>
      <Button data-part="save">Save</Button>
      <Dialog>
        <DialogTrigger data-part="edit">Edit</DialogTrigger>
        <DialogContent data-part="box">
          <DialogTitle>Edit</DialogTitle>
          <Input aria-label="Title" value={title} onValueChange={setTitle} data-part="title" />
          <DialogClose>Cancel</DialogClose>
          <DialogClose>Apply</DialogClose>
        </DialogContent>
      </Dialog>
      <Popover>
        <PopoverTrigger data-part="more">More</PopoverTrigger>
        <PopoverContent><Button>Copy</Button></PopoverContent>
      </Popover>
    </>
  )
}

const word = (label, value) => {
  if (Array.isArray(value)) return value.map(long).join(", ")
  if (isDate(value)) return long(value)
  return label === "Price" && value !== null ? `$${value.toFixed(2)}` : `${value ?? ""}`
}

show(Page)

const start = window.start
let agent
let told = []
let keeps
window.start = (settings) => {
  agent = createAgent()
  keeps = settings.animated
  observe(({ label, key, previous, value, reason, source }) => key === "month" || told.push(`${label} ${key} ${word(label, previous)}>${word(label, value)} ${reason} ${source}`))
  start(settings)
}

const said = (result) => result.ok
  ? `done${result.steps.map((step) => typeof step.result === "string" ? ` [${step.result}]` : "").join("")}`
  : `step ${result.error.step} failed: ${result.error.message}`

const argsOf = (ref, args) => {
  if (ref === "Day") return args.length > 1 ? [args.map(iso)] : [iso(args[0])]
  return args.map((arg) => ({ true: true, false: false })[arg] ?? (ref === "Price" ? Number(arg) : arg))
}

window.steps = {
  act: (rest) => {
    told = []
    const steps = rest.replaceAll("/", "\n").split("; ").map((line) => {
      const [ref, action, ...args] = line.split("|")
      return { ref, action, args: argsOf(ref, args) }
    })
    agent.act({ steps }).then((result) => told.push(said(result).replace(/Its labels: .*?\. /, "")))
  },
}

window.snapshot = () => ({ told: (keeps ? told : told.splice(0)).join("; ").replaceAll("\n", "/") })
