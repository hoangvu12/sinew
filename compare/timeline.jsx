import { Timeline, TimelineItem, TimelineTitle } from "@ui-sdk/react/timeline"
import { partOf, show } from "./page.jsx"

function Page({ statuses = [], ...options }) {
  return (
    <>
      <button data-part="before" />
      <Timeline {...options} data-part="events" aria-label="Order">
        {["ordered", "packed", "sent", "delivered"].map((name, at) => (
          <TimelineItem key={name} value={name} status={statuses[at]} data-part={name}>
            <TimelineTitle>{name}</TimelineTitle>
            <button data-part={`${name}>more`} />
          </TimelineItem>
        ))}
      </Timeline>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => ({ focus: partOf(document.activeElement) })

show(Page)
