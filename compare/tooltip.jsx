import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

const at = ([left, top, width, height]) => ({ left, top, width, height })
const said = (name) => (open, { reason }) => report(`${name} ${open ? "open" : "close"} ${reason}`)

function Page({ closeOnPress, toggleable, disabled, both }) {
  return (
    <>
      <button data-part="before" style={at([0, 0, 20, 20])} />
      <Tooltip onOpenChange={said("save")} closeOnPress={closeOnPress} toggleable={toggleable} disabled={disabled}>
        <TooltipTrigger data-part="save" style={at([200, 160, 100, 32])} />
        <TooltipContent data-part="save tip">Save</TooltipContent>
      </Tooltip>
      <Tooltip onOpenChange={said("copy")}>
        <TooltipTrigger data-part="copy" style={at([400, 160, 100, 32])}>Copy</TooltipTrigger>
        <TooltipContent data-part="copy tip">Copies it</TooltipContent>
      </Tooltip>
      {both && (
        <Popover onOpenChange={said("menu")}>
          <Tooltip onOpenChange={said("more")}>
            <TooltipTrigger render={<PopoverTrigger />} data-part="more" style={at([400, 300, 100, 32])}>More</TooltipTrigger>
            <TooltipContent data-part="more tip">Opens it</TooltipContent>
          </Tooltip>
          <PopoverContent data-part="menu"><button data-part="inside" style={at([10, 10, 60, 24])} /></PopoverContent>
        </Popover>
      )}
    </>
  )
}

const spoken = (part) => {
  const textOf = (attribute) => document.getElementById(part.getAttribute(attribute))?.textContent
  return [textOf("aria-labelledby") ?? part.textContent, textOf("aria-describedby")].filter(Boolean).join(", ")
}

window.snapshot = () => {
  const tip = document.querySelector("[data-part$=tip][data-open]")
  const box = tip?.getBoundingClientRect()
  return {
    tip: tip ? rounded([box.x, box.y, box.width, box.height]) : "-",
    instant: tip?.hasAttribute("data-instant") ? "at once" : "-",
    focus: partOf(document.activeElement),
    names: ["save", "copy"].map((name) => spoken(document.querySelector(`[data-part=${name}]`))).join("; "),
    said: takeSaid(),
    events: takeReports().split("; ").sort().join("; "),
  }
}

show(Page)
