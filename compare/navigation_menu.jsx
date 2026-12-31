import {
  createNavigationMenuController, NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuItem,
  NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = (left, top, width, height) => ({ position: "absolute", left, top, width, height })
const controller = createNavigationMenuController()
window.steps = {
  open: (value) => controller.setValue(value),
  shut: () => controller.close(),
  focus: (value) => controller.focus(value || undefined),
}

const Link = ({ name, row = 0, ...props }) => <NavigationMenuLink data-part={name} href="#" style={at(10, 10 + row * 30, 80, 24)} {...props}>{name}</NavigationMenuLink>

function Panel({ value, label = value, place, size, disabled, children }) {
  return (
    <NavigationMenuItem value={value}>
      <NavigationMenuTrigger data-part={value} disabled={disabled} style={place}>{label}</NavigationMenuTrigger>
      <NavigationMenuContent data-part={`${value} panel`} style={{ width: size[0], height: size[1] }}>{children}</NavigationMenuContent>
    </NavigationMenuItem>
  )
}

function Nested(waits) {
  return (
    <NavigationMenu {...waits} orientation="vertical" onValueChange={(value, { reason }) => report(`inner ${value ?? "-"} ${reason}`)}>
      <NavigationMenuList>
        <Panel value="overlays" place={at(10, 70, 80, 24)} size={[100, 44]}><Link name="dialog" /></Panel>
        <Panel value="forms" place={at(10, 100, 80, 24)} size={[100, 44]}><Link name="field" /></Panel>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function Page({ orientation, rtl, nested, current, follow, tall, slides, ...options }) {
  const place = (index) => (orientation === "vertical" ? at(100, 60 + index * 24, 60, 24) : at(rtl ? 480 - index * 60 : 100 + index * 60, 60, 60, tall ? 40 : 24))
  return (
    <>
      <button data-part="before" style={at(0, 0, 20, 20)} />
      <NavigationMenu orientation={orientation} controller={controller} onValueChange={(value, { reason, source }) => report(`${value ?? "-"} ${reason} ${source}`)} data-slides={slides} {...options}>
        <NavigationMenuList>
          <Panel value="guides" place={place(0)} size={[200, 80]}><Link name="intro" /><Link name="setup" row={1} closeOnSelect={false} /></Panel>
          <NavigationMenuItem><NavigationMenuLink data-part="docs" href="#" current={current} style={place(1)}>docs</NavigationMenuLink></NavigationMenuItem>
          <Panel value="parts" place={place(2)} size={[260, nested ? 134 : 74]}><Link name="menu" /><Link name="tabs" row={1} closeOnSelect />{nested && <Nested delay={options.delay} closeDelay={options.closeDelay} />}</Panel>
          <Panel value="off" place={place(3)} size={[100, 44]} disabled><Link name="none" /></Panel>
          <Panel value="more" place={place(4)} size={[120, 74]}><input data-part="find" style={at(10, 10, 80, 24)} /><Link name="blog" row={1} /></Panel>
        </NavigationMenuList>
        <NavigationMenuIndicator followHover={follow} />
        <NavigationMenuViewport />
      </NavigationMenu>
      <button data-part="after" style={at(620, 460, 20, 20)} />
    </>
  )
}

const boxOf = (element) => {
  const box = element.getBoundingClientRect()
  return rounded([box.x, box.y, box.width, box.height])
}

function indicator() {
  const line = document.querySelector("[data-slot=navigation-menu-indicator]")
  const side = (name) => parseFloat(line.style.getPropertyValue(`--active-item-${name}`))
  return line.hasAttribute("data-visible") ? rounded([side("left"), side("top"), side("width"), side("height")]) : "-"
}

window.snapshot = () => {
  const order = ["guides", "parts", "more", "overlays", "forms"]
  const contents = [...document.querySelectorAll("[data-slot=navigation-menu-content]")].map((panel) => {
    const name = partOf(panel).replace(" panel", "")
    return [name, boxOf(panel), panel.dataset.motion].filter(Boolean)
  }).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map((words) => words.join(" "))
  return { open: contents.join("; ") || "-", line: indicator(), focus: partOf(document.activeElement), events: takeReports() }
}

show(Page)
