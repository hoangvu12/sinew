import { useState } from "react"
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const bare = { position: "absolute", padding: 0, border: 0, width: 20, height: 20 }

function Page({ refuse, ...options }) {
  const [names, setNames] = useState(["home", "inbox", "drafts", "sent"])
  window.steps = { remove: (name) => setNames(names.filter((held) => held !== name)) }
  return (
    <>
      <button data-part="before" style={{ ...bare, left: 0, top: 0 }} />
      <Tabs
        {...options}
        onValueChange={(value, details) => {
          report(`value ${value} ${details.reason}`)
          if (value === refuse) details.cancel()
        }}
      >
        <TabsList data-part="list">
          {names.map((name) => (
            <TabsTab key={name} value={name} disabled={name === "drafts"} data-part={`tab:${name}`}>{name}</TabsTab>
          ))}
          <TabsIndicator />
        </TabsList>
        {names.map((name) => (
          <TabsPanel key={name} value={name} data-part={`panel:${name}`}>{name === "inbox" ? <button data-part="inside">In</button> : null}</TabsPanel>
        ))}
      </Tabs>
      <button data-part="after" style={{ ...bare, left: 620, top: 460 }} />
    </>
  )
}

window.snapshot = () => {
  const selected = document.querySelector("[role=tab][data-selected]")
  const indicator = document.querySelector("[role=presentation]")
  const side = (name) => parseFloat(indicator.style.getPropertyValue(`--active-tab-${name}`)) || 0
  return {
    focus: partOf(document.activeElement),
    selected: selected ? partOf(selected) : "-",
    panel: partOf(document.querySelector("[role=tabpanel]:not([hidden])")),
    direction: indicator.dataset.activationDirection,
    indicator: rounded(["left", "top", "width", "height"].map(side)),
    events: takeReports(),
  }
}

show(Page)
