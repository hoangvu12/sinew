import { createAgent } from "@ui-sdk/react/agent"
import { createHistory, describeEntry, stageChanges } from "@ui-sdk/react/history"
import { Input } from "@ui-sdk/react/input"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Switch } from "@ui-sdk/react/switch"
import { show } from "./page.jsx"

const days = ["Monday", "Tuesday", "Friday"].map((name) => ({ value: name, label: name }))

function Page({ secret }) {
  return (
    <>
      <Switch aria-label="Wifi" data-part="wifi" />
      <RadioGroup aria-label="Plan" defaultValue="Free" data-part="plan">
        {["Free", "Team", "Large"].map((plan) => <Radio key={plan} value={plan} data-part={plan}>{plan}</Radio>)}
      </RadioGroup>
      <Select items={days} multiple defaultValue={["Monday"]}>
        <SelectTrigger aria-label="Days" data-part="days"><SelectValue /></SelectTrigger>
        <SelectContent>{days.map(({ value }) => <SelectItem key={value} value={value} data-part={value}>{value}</SelectItem>)}</SelectContent>
      </Select>
      <Input aria-label="Name" defaultValue="Ana" data-part="name" data-agent-secret={secret ? "" : undefined} />
    </>
  )
}

show(Page)

const start = window.start
let agent
let history
let staged
let answer
let left = []
let hasReverted = false

const words = (value) => [].concat(value).join(", ")
const finish = (failed) => left.push(`left ${failed.map(({ key, value }) => `${key} ${words(value)}`).join(", ") || "nothing"}`)

window.start = (settings) => {
  agent = createAgent(settings.asks ? { allow: () => new Promise((resolve) => (answer = resolve)) } : {})
  history = createHistory(agent)
  start(settings)
}

window.steps = {
  act: (rest) => {
    const [ref, action, value] = rest.split("|")
    agent.act({ steps: [{ ref, action, args: [{ true: true, false: false }[value] ?? value] }] })
  },
  answer: () => answer(true),
  seek: (to) => {
    left = []
    history.seek(Number(to)).then(finish)
  },
  undo: (source) => {
    left = []
    history.undoSource(source).then(finish)
  },
  stage: (rest) => {
    stageChanges(agent, rest.split("; ").map((line) => {
      const [ref, key, value] = line.split("|")
      return { ref, key, value: { true: true }[value] ?? (value.includes(", ") ? value.split(", ") : value) }
    })).then((done) => {
      staged = done
      left.push(`staged ${done.applied.map(({ before, value }) => `${words(before)}>${words(value)}`).join("; ")}`)
    })
  },
  revert: () => {
    left = []
    staged.revert().then((failed) => {
      if (!hasReverted) finish(failed)
      hasReverted = true
    })
  },
  clear: () => history.clear(),
}

window.snapshot = () => ({
  entries: `${history.position()} of ${history.entries().map((entry) => describeEntry(entry) + (entry.reverted ? " (reverted)" : "")).join("; ") || "-"}`,
  holds: agent.snapshot().map((one) => words(one.value ?? one.checked ?? "")).join("; "),
  left: left.join("; ") || "-",
})
