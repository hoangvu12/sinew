import { createAgent } from "@ui-sdk/react/agent"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { observe } from "@ui-sdk/react/observe"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { Switch } from "@ui-sdk/react/switch"
import { partOf, show } from "./page.jsx"

const regions = ["Europe", "Asia", "America"].map((name) => ({ value: name, label: name }))

function Page({ keeps, marks }) {
  return (
    <>
      <section aria-label="Sound" data-part="sound">
        <Switch data-part="wifi" aria-label="Wifi" onCheckedChange={(_, details) => keeps && details.cancel()} />
      </section>
      <Select items={regions} defaultValue="Europe">
        <SelectTrigger aria-label="Region" data-part="region"><SelectValue /></SelectTrigger>
        <SelectContent data-part="list">
          {regions.map(({ value }) => <SelectItem key={value} value={value} data-part={value}>{value}</SelectItem>)}
        </SelectContent>
      </Select>
      <RadioGroup aria-label="Plan" defaultValue="Free" data-part="plan">
        {["Free", "Team", "Large"].map((plan) => <Radio key={plan} value={plan} data-part={plan}>{plan}</Radio>)}
      </RadioGroup>
      <Input aria-label="Name" defaultValue="Ana" data-part="name" data-agent-secret={marks ? "" : undefined} />
      <section aria-label="Alerts" data-part="alerts">
        <Switch data-part="mail" aria-label="Wifi" data-agent-hidden={marks ? "" : undefined} />
      </section>
      <Button data-part="save" data-agent-confirm={marks ? "Charges $20 to your card" : undefined}>Save</Button>
      <Slider defaultValue={50} step={5}>
        <SliderControl data-part="volume">
          <SliderTrack data-part="track"><SliderIndicator /><SliderThumb aria-label="Volume" data-part="thumb" /></SliderTrack>
        </SliderControl>
      </Slider>
    </>
  )
}

const word = (value) => [].concat(value ?? "").join(", ")

show(Page)

const start = window.start
let agent
let asked
let showsFocus
let told = []
window.start = (settings) => {
  showsFocus = settings.focus
  agent = createAgent(settings.asks ? { timeout: 1000, allow: (step) => new Promise((answer) => {
    told.push(`asked ${step.action} ${step.label} ${step.args.join(" ")}${step.confirm ? ` (${step.confirm})` : ""}`)
    asked = answer
  }) } : {})
  observe(({ label, key, previous, value, reason, source }) => (key === "open" && source === "agent") || told.push(`${label} ${key} ${word(previous)}>${word(value)} ${reason} ${source}`))
  start(settings)
}

const said = (result) => result.ok
  ? `done${result.steps.map((step) => typeof step.result === "string" ? ` [${step.result}]` : "").join("")}`
  : `step ${result.error.step} failed: ${result.error.message}`

window.steps = {
  act: (rest) => {
    told = []
    const steps = rest.split("; ").map((line) => {
      const [ref, action, ...args] = line.split("|")
      const known = { true: true, false: false }
      return { ref, action, args: args.map((arg) => known[arg] ?? (arg !== "" && !isNaN(arg) ? Number(arg) : arg)) }
    })
    agent.act({ steps }).then((result) => told.push(said(result)))
  },
  answer: (rest) => asked(rest === "yes"),
}

window.snapshot = () => {
  return { ...(showsFocus && { focus: partOf(document.activeElement) }), told: told.join("; ") }
}
