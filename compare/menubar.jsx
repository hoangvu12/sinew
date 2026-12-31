import { Menu, MenuContent, MenuItem, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from "@ui-sdk/react/menu"
import { createMenubarController, Menubar } from "@ui-sdk/react/menubar"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = (left, top, width, height) => ({ position: "absolute", left, top, width, height })
const controller = createMenubarController()
window.steps = { focus: () => controller.focus() }

const Item = (props) => <MenuItem data-part={props.value} data-row {...props} />

function One({ value, label, place, disabled, children }) {
  const said = (open, { reason }) => report(`${value} ${open ? "open" : "close"} ${reason}`)
  return (
    <Menu onOpenChange={said} onAction={(chosen, { source }) => report(`act ${chosen} ${source}`)}>
      <MenuTrigger data-part={value} disabled={disabled} style={place}>{label}</MenuTrigger>
      <MenuContent data-part={`${value} menu`}>{children}</MenuContent>
    </Menu>
  )
}

function Page({ orientation, ...options }) {
  const place = (index) => (orientation === "vertical" ? at(100, 60 + index * 24, 60, 24) : at(100 + index * 60, 60, 60, 24))
  const said = (open, { reason }) => report(`recent ${open ? "open" : "close"} ${reason}`)
  return (
    <>
      <button data-part="before" style={at(0, 0, 20, 20)} />
      <Menubar orientation={orientation} controller={controller} {...options}>
        <One value="file" label="File" place={place(0)}>
          <Item value="new">New</Item>
          <MenuSub onOpenChange={said}>
            <MenuSubTrigger data-part="recent" data-row>Recent</MenuSubTrigger>
            <MenuSubContent data-part="recents"><Item value="alpha">Alpha</Item><Item value="beta">Beta</Item></MenuSubContent>
          </MenuSub>
          <Item value="quit">Quit</Item>
        </One>
        <One value="edit" label="Edit" place={place(1)}>
          <Item value="undo">Undo</Item>
          <Item value="redo">Redo</Item>
        </One>
        <One value="view" label="View" place={place(2)} disabled><Item value="zoom">Zoom</Item></One>
        <One value="help" label="Help" place={place(3)}><Item value="about">About</Item></One>
      </Menubar>
      <button data-part="after" style={at(620, 460, 20, 20)} />
    </>
  )
}

window.snapshot = () => {
  const open = [...document.querySelectorAll("[role=menu][data-open]")].map((menu) => {
    const box = menu.getBoundingClientRect()
    const lit = [...menu.querySelectorAll("[data-highlighted]")].find((row) => row.closest("[role=menu]") === menu)
    return `${partOf(menu)} ${rounded([box.x, box.y, box.width, box.height])} ${partOf(lit)}`
  })
  return { open: open.join(" > ") || "-", focus: partOf(document.activeElement), events: takeReports() }
}

show(Page)
