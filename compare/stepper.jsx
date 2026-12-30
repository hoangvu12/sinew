import { useState } from "react"
import { Stepper, StepperItem, StepperList, StepperNext, StepperPanel, StepperPrevious, StepperTrigger } from "@ui-sdk/react/stepper"
import { partOf, report, show, takeReports } from "./page.jsx"

function Page({ completed, ...options }) {
  const [names, setNames] = useState(["cart", "ship", "gift", "pay", "done"])
  window.steps = { remove: (name) => setNames(names.filter((held) => held !== name)) }
  return (
    <Stepper {...options} onValueChange={(value, { reason, source }) => report(`${value} ${reason} ${source}`)}>
      <StepperPrevious data-part="previous" />
      <StepperList>
        {names.map((name) => (
          <StepperItem key={name} value={name} disabled={name === "gift"} completed={name === completed}>
            <StepperTrigger data-part={name} />
          </StepperItem>
        ))}
      </StepperList>
      {names.map((name) => <StepperPanel key={name} value={name}><button data-part={`${name}:field`} /></StepperPanel>)}
      <StepperNext data-part="next" />
    </Stepper>
  )
}

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  steps: [...document.querySelectorAll("li")].map(({ dataset }) => ("current" in dataset ? "current" : "complete" in dataset ? "complete" : "upcoming") + ("disabled" in dataset ? "*" : "")).join(" "),
  ends: ["previous", "next"].filter((name) => "disabled" in document.querySelector(`[data-part=${name}]`).dataset).join(" ") || "-",
  events: takeReports(),
})

show(Page)
