import { useState } from "react"
import { Dialog, DialogClose, DialogContent } from "@ui-sdk/react/dialog"
import {
  Menu, MenuCheckboxItem, MenuContent, MenuContextTrigger, MenuItem, MenuRadioGroup, MenuRadioItem,
  MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger,
} from "@ui-sdk/react/menu"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

const at = ([left, top, width, height]) => ({ position: "absolute", left, top, width, height })
let settle
const said = (name) => (open, { reason }) => report(`${name}${open ? "open" : "close"} ${reason}`)

const keyed = [
  { value: "new", label: "New", shortcut: "mod+n" },
  { type: "submenu", label: "Recent", items: [{ value: "beta", label: "Beta", shortcut: "mod+b" }] },
  { value: "delete", label: "Delete", shortcut: "mod+d", disabled: true },
]

const Item = (props) => <MenuItem data-part={props.value} data-row {...props} />

function Page({ modal, loop, side, align, trigger = [200, 60, 100, 24], disabled, dismissible, long, refuse, subDisabled, ring }) {
  const [payload, setPayload] = useState("one")
  const [checked, setChecked] = useState(["bold", "date"])
  const [isAsking, setIsAsking] = useState(false)
  const [gone, setGone] = useState("")
  window.checked = checked
  window.showsRing = ring
  window.steps = {
    finish: () => settle.resolve(),
    fail: () => settle.reject("no disk"),
    gone: (name) => setGone(name),
  }
  const act = (value, { source }) => {
    report(`act ${value} ${source}`)
    if (value === "ask") setIsAsking(true)
    if (value === "save") return new Promise((resolve, reject) => (settle = { resolve, reject }))
  }
  const rows = Array.from({ length: 40 }, (_, at) => <Item key={at} value={`row${at}`}>{`${at % 7 ? "Row" : "Line"} ${at}`}</Item>)
  return (
    <>
      <button data-part="before" style={at([0, 0, 20, 20])} />
      <Menu
        items={keyed} modal={modal} loop={loop} dismissible={dismissible} onAction={act}
        onOpenChange={said("")} onDismissAttempt={({ reason }) => report(`refused ${reason}`)} onPayloadChange={(next) => setPayload(next)}
      >
        {gone !== "trigger" && <MenuTrigger data-part="trigger" payload="one" shortcut="mod+m" disabled={disabled} style={at(trigger)}>File</MenuTrigger>}
        <MenuTrigger data-part="other" payload="two" disabled={disabled} style={at([400, 60, 100, 24])}>Edit</MenuTrigger>
        <MenuContextTrigger data-part="area" payload="area" style={at([20, 200, 160, 200])}>
          <button data-part="inside" style={at([10, 10, 60, 24])} />
        </MenuContextTrigger>
        <MenuContent data-part="menu" side={side} align={align}>
          {long ? rows : (
            <>
              <Item value="new" shortcut="mod+n">New</Item>
              <MenuSub onOpenChange={said("recent ")}>
                <MenuSubTrigger data-part="recent" data-row disabled={subDisabled}>Recent</MenuSubTrigger>
                <MenuSubContent data-part="recents">
                  <Item value="alpha">Alpha</Item>
                  <MenuSub onOpenChange={said("more ")}>
                    <MenuSubTrigger data-part="more" data-row>More</MenuSubTrigger>
                    <MenuSubContent data-part="mores">
                      <Item value="deep">Deep</Item>
                      <Item value="deeper">Deeper</Item>
                    </MenuSubContent>
                  </MenuSub>
                  <Item value="beta">Beta</Item>
                </MenuSubContent>
              </MenuSub>
              <MenuSub onOpenChange={said("share ")}>
                <MenuSubTrigger data-part="share" data-row>Share</MenuSubTrigger>
                <MenuSubContent data-part="shares"><Item value="mail">Mail</Item></MenuSubContent>
              </MenuSub>
              <Item value="delete" disabled>Delete</Item>
              <MenuSeparator data-part="line" />
              <MenuCheckboxItem
                value="bold" data-part="bold" data-row checked={checked.includes("bold")}
                onCheckedChange={(on, { reason, source }) => {
                  report(`check bold ${on} ${reason} ${source}`)
                  if (refuse !== "bold") setChecked(on ? [...checked, "bold"] : checked.filter((one) => one !== "bold"))
                }}
              >Bold</MenuCheckboxItem>
              <MenuCheckboxItem
                value="wrap" data-part="wrap" data-row closeOnSelect checked={checked.includes("wrap")}
                onCheckedChange={(on, { reason, source }) => {
                  report(`check wrap ${on} ${reason} ${source}`)
                  setChecked(on ? [...checked, "wrap"] : checked.filter((one) => one !== "wrap"))
                }}
              >Wrap</MenuCheckboxItem>
              <MenuRadioGroup
                name="sort" value={checked.includes("date") ? "date" : checked.includes("name") ? "name" : null}
                onValueChange={(value, { reason, source }) => {
                  report(`pick ${value} ${reason} ${source}`)
                  setChecked([...checked.filter((one) => one !== "date" && one !== "name"), value])
                }}
              >
                <MenuRadioItem value="date" data-part="date" data-row>Date</MenuRadioItem>
                <MenuRadioItem value="name" data-part="name" data-row closeOnSelect>Name</MenuRadioItem>
              </MenuRadioGroup>
              <Item value="zoom" closeOnSelect={false}>Zoom</Item>
              <Item value="save">Save</Item>
              <Item value="ask">Ask</Item>
            </>
          )}
        </MenuContent>
      </Menu>
      <Dialog open={isAsking} onOpenChange={setIsAsking}>
        <DialogContent data-part="dialog" aria-label="Sure?" style={at([200, 200, 200, 100])}><DialogClose data-part="yes" style={at([10, 10, 60, 24])}>Yes</DialogClose></DialogContent>
      </Dialog>
      <button data-part="after" style={at([620, 460, 20, 20])} />
      <output data-part="payload" hidden>{payload}</output>
    </>
  )
}

const shown = (name) => {
  const part = document.querySelector(`[data-part=${name}]`)
  return part?.hasAttribute("data-open") ? part : null
}
const rectOf = (part) => {
  const box = part.getBoundingClientRect()
  return rounded([box.x, box.y, box.width, box.height])
}
const listed = (name) => {
  const part = shown(name)
  if (!part) return "-"
  const lit = [...part.querySelectorAll("[data-highlighted]")].find((row) => row.closest("[role=menu]") === part)
  return `${rectOf(part)} ${partOf(lit)}`
}

window.snapshot = () => {
  const menu = shown("menu")
  const subs = ["recents", "mores", "shares"].filter(shown).map(listed)
  return {
    menu: listed("menu"),
    subs: subs.join(" > ") || "-",
    says: menu ? `${document.getElementById(menu.getAttribute("aria-labelledby"))?.textContent ?? "-"} ${menu.scrollTop}` : "-",
    focus: partOf(document.activeElement) + (window.showsRing && document.activeElement.matches(":focus-visible") ? " ring" : ""),
    checked: [...window.checked].sort().join("+"),
    busy: partOf(document.querySelector("[data-pending]")),
    payload: document.querySelector("[data-part=payload]").textContent,
    said: takeSaid(),
    events: takeReports(),
  }
}

show(Page)
