import { useState } from "react"
import { Command, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList } from "@ui-sdk/react/command"
import { Dialog, DialogContent, DialogTrigger } from "@ui-sdk/react/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@ui-sdk/react/select"
import { partOf, report, show, takeReports, takeSaid } from "./page.jsx"

const command = (value, label, more) => ({ value, label, ...more })
const group = (label, items) => ({ type: "group", label, items })
const lists = {
  git: [
    command("push", "Git push", { shortcut: "mod+p" }),
    command("pull", "Git pull"),
    command("stash", "Stash", { disabled: true, shortcut: "mod+s" }),
    command("graph", "Open graph", { keywords: ["tree"], shortcut: "mod+enter" }),
    command("settings", "Settings"),
    command("set", "Set author"),
  ],
  groups: [
    group("Go to", [command("home", "Go home"), command("inbox", "Open inbox")]),
    group("Look", [
      command("theme", "Change theme", { items: [command("light", "Light"), command("dark", "Dark"), command("more", "More", { items: [command("dim", "Dim", { shortcut: "mod+d" })] })] }),
      command("zoom", "Zoom in"),
    ]),
  ],
  rows: Array.from({ length: 30 }, (_, at) => command(`row${at}`, `Row ${at}`)),
}
const waiting = {}

function Page({ items: list = "git", recent, filter, auto, loop, slow = [], loads, inDialog, refuse, soldOut, start = [] }) {
  const [items, setItems] = useState(lists[list])
  const [pages, setPages] = useState(start)
  const [status, setStatus] = useState("idle")
  const meals = soldOut ? [] : ["one", "two"]
  const [isOpen, setIsOpen] = useState(false)
  window.steps = {
    results: (names) => setItems(names.split(",").filter(Boolean).map((name) => command(name, name))),
    status: setStatus,
    finish: (value) => waiting[value].done(),
    fail: (value) => waiting[value].fail(new Error("no")),
  }
  const row = (one) => one.type === "group" ? (
    <CommandGroup key={one.label}>
      <CommandGroupLabel data-part={`heading:${one.label}`}>{one.label}</CommandGroupLabel>
      {one.items.map(row)}
    </CommandGroup>
  ) : (
    <CommandItem key={one.value} value={one.value} label={one.label} keywords={one.keywords} disabled={one.disabled} shortcut={one.shortcut} data-part={`item:${one.value}`}>
      {({ error }) => <span data-failed={error ? "" : undefined}>{one.label}</span>}
    </CommandItem>
  )
  const palette = (
    <Command
      items={items} emptyItems={recent && recent.map((name) => command(name, name))} filter={filter === "none" ? false : filter}
      autoHighlight={auto !== "off"} loop={loop} status={status} pages={pages}
      onAction={(value) => {
        report(`run ${value}`)
        if (inDialog) setIsOpen(false)
        if ([].concat(slow).includes(value)) return new Promise((done, fail) => (waiting[value] = { done, fail }))
      }}
      onQueryChange={(query, { reason }) => report(`query ${query || "-"} ${reason}`)}
      onPagesChange={(next, details) => {
        report(`pages ${next.join("/") || "-"} ${details.reason}`)
        if (next.includes(refuse)) details.cancel()
        else setPages(next)
      }}
      onLoadMore={loads && (() => { report("load"); setStatus("loading") })}
    >
      <CommandInput aria-label="Search commands" data-part="input" />
      <CommandList data-part="rows">{(state) => state.items.map(row)}</CommandList>
    </Command>
  )
  return (
    <>
      <button data-part="before" />
      <input data-part="field" />
      {inDialog && (
        <Select items={meals.map((name) => command(name, name))} onOpenChange={(open) => report(`food ${open ? "open" : "close"}`)}>
          <SelectTrigger data-part="food">Food</SelectTrigger>
          <SelectContent data-part="foods">{soldOut && <div style={{ height: 28 }} />}{meals.map((name) => <SelectItem key={name} value={name} data-part={name}>{name}</SelectItem>)}</SelectContent>
        </Select>
      )}
      {inDialog ? (
        <Dialog open={isOpen} onOpenChange={(open, { reason }) => { report(`${open ? "open" : "close"} ${reason}`); setIsOpen(open) }}>
          <DialogTrigger shortcut="mod+k" data-part="trigger">Search</DialogTrigger>
          <DialogContent data-part="palette">{palette}</DialogContent>
        </Dialog>
      ) : <div data-part="palette">{palette}</div>}
      <button data-part="after" />
    </>
  )
}

const part = (name) => document.querySelector(`[data-part="${name}"]`)

window.snapshot = () => {
  const palette = part("palette")
  const isShown = palette && !palette.closest("[hidden]") && palette.getClientRects().length > 0 && !palette.hasAttribute("data-closed")
  const input = isShown ? part("input") : null
  const list = isShown ? part("rows") : null
  const rows = list ? [...list.querySelectorAll("[data-part]")].filter((row) => !row.closest("[hidden]")) : []
  const names = rows.map((row) => `${partOf(row).replace("item:", "")}${row.hasAttribute("data-disabled") ? "x" : ""}${row.hasAttribute("data-pending") ? "…" : ""}${row.querySelector("[data-failed]") ? "!" : ""}`)
  return {
    open: isShown ? "open" : "closed",
    food: part("food")?.getAttribute("aria-expanded") === "true" ? "food" : "-",
    focus: partOf(document.activeElement),
    highlighted: (isShown && list.querySelector("[data-highlighted]")?.dataset.part.replace("item:", "")) || "-",
    text: input?.value || "-",
    rows: names.length > 12 ? names.length : names.join(",") || "-",
    scroll: list ? Math.round(list.scrollTop) : 0,
    said: takeSaid(),
    events: takeReports(),
  }
}

show(Page)
