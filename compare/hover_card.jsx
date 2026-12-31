import { HoverCard, HoverCardContent, HoverCardTrigger } from "@ui-sdk/react/hover-card"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = ([left, top, width, height]) => ({ left, top, width, height })
const said = (name) => (open, { reason }) => report(`${name}${open ? "open" : "close"} ${reason}`)

function Page({ empty, disabled }) {
  return (
    <>
      <button data-part="before" style={at([0, 0, 20, 20])} />
      <HoverCard onOpenChange={said("")} disabled={disabled}>
        <HoverCardTrigger data-part="link" href="#" style={at([200, 160, 100, 32])}>Ada</HoverCardTrigger>
        <HoverCardContent data-part="popup">
          {!empty && <button data-part="follow" style={at([10, 10, 60, 24])} />}
          {!empty && (
            <HoverCard onOpenChange={said("inner ")}>
              <HoverCardTrigger data-part="team" href="#" style={at([80, 10, 60, 24])}>Team</HoverCardTrigger>
              <HoverCardContent data-part="inner"><button data-part="join" style={at([10, 10, 60, 24])} /></HoverCardContent>
            </HoverCard>
          )}
        </HoverCardContent>
      </HoverCard>
      <button data-part="after" style={at([620, 460, 20, 20])} />
    </>
  )
}

const shown = (name) => {
  const part = document.querySelector(`[data-part=${name}][data-open]`)
  if (!part || part.tagName === "A") return "-"
  const box = part.getBoundingClientRect()
  return rounded([box.x, box.y, box.width, box.height])
}

window.snapshot = () => ({ popup: shown("popup"), inner: shown("inner"), focus: partOf(document.activeElement), events: takeReports() })

show(Page)
