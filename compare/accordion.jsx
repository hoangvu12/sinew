import { createAccordionController, Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { partOf, report, show, takeReports } from "./page.jsx"

const controller = createAccordionController()
window.steps = {
  all: (what) => controller[what === "open" ? "openAll" : "closeAll"](),
  one: (name) => controller.open(name),
}

const said = (value, { reason, source }) => report(`${value} ${reason} ${source}`)

function Page({ alone, stuck, ...options }) {
  return (
    <>
      <button data-part="before" />
      {alone ? (
        <Collapsible onOpenChange={said} onOpenChangeComplete={(open) => report(`finished ${open}`)} disabled={stuck}>
          <CollapsibleTrigger data-part="alone" />
          <CollapsiblePanel data-part="alone:panel" />
        </Collapsible>
      ) : (
        <Accordion {...options} controller={controller} onValueChange={(value, details) => details.reason !== "imperative" && said(value.join("+") || "-", details)}>
          {["one", "two", "three"].map((name) => (
            <AccordionItem key={name} value={name} disabled={name === "two"} onOpenChangeComplete={(open) => report(`${name} finished ${open}`)}>
              <AccordionHeader><AccordionTrigger data-part={name} /></AccordionHeader>
              <AccordionPanel data-part={`${name}:panel`} />
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </>
  )
}

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  open: [...document.querySelectorAll("[data-part$=panel]:not([hidden])")].map((panel) => panel.dataset.part.split(":")[0]).join(", ") || "-",
  events: takeReports(),
})

show(Page)
