import { createAgent } from "@ui-sdk/react/agent"
import { Button } from "@ui-sdk/react/button"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { Switch } from "@ui-sdk/react/switch"
import { useState } from "react"
import { show } from "./page.jsx"

const days = ["Monday", "Tuesday", "Friday"].map((name) => ({ value: name, label: name }))
let told = []

function Page() {
  const [people, setPeople] = useState(["Jane Doe", "Bo Li"])
  return (
    <>
      <ul>
        {people.map((name) => (
          <li key={name}>
            <span>{name}</span>
            {name === "Bo Li" && <Button>Edit</Button>}
            <Button onClick={() => setPeople(people.filter((one) => one !== name))}>Remove</Button>
          </li>
        ))}
      </ul>
      <Popover>
        <PopoverTrigger>More</PopoverTrigger>
        <PopoverContent>
          <Button onClick={() => told.push("copied")}>Copy</Button>
          <Button onClick={() => told.push("shared")}>Share</Button>
        </PopoverContent>
      </Popover>
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsiblePanel>Nothing here</CollapsiblePanel>
      </Collapsible>
      <Switch aria-label="Locked" disabled />
      <Select items={days} multiple defaultValue={["Monday"]}>
        <SelectTrigger aria-label="Days" data-part="days"><SelectValue /></SelectTrigger>
        <SelectContent>{days.map(({ value }) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
      </Select>
    </>
  )
}

show(Page)

const agent = createAgent()
const said = (result) => result.ok ? "done" : `step ${result.error.step} failed: ${result.error.message}`
const found_text = (found) => found.error ?? found.map((one) => `${one.label}${one.row ? ` (${one.row})` : ""}${one.items ? `: ${one.items.map((item) => item.label).join(", ")}` : ""}`).join("; ")

window.steps = {
  act: (input) => {
    told = []
    agent.act(JSON.parse(input)).then((result) => told.push(said(result)))
  },
  query: async (input) => {
    told = [found_text(await agent.query(JSON.parse(input)))]
  },
}

window.snapshot = () => ({ told: told.join("; ") })
