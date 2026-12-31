import { useMemo, useState } from "react"
import { Tree, TreeGroup, TreeItem, TreeItemCheckbox, TreeItemIndicator, TreeItemLabel, createTreeController } from "@ui-sdk/react/tree"
import { rounded, show, takeSaid } from "./page.jsx"

const reports = []
function report(text) {
  const last = reports.at(-1)?.split(" ")
  if (text.startsWith("open ") && last?.[0] === "open") reports.push([...text.split(" ").slice(0, 2), ...reports.pop().split(" ").slice(2)].join(" "))
  else reports.push(text)
}

const leaf = (value, disabled) => ({ value, label: value, disabled })
const branch = (value, children, disabled) => ({ value, label: value, children, disabled })
const start = [
  branch("docs", [branch("guide", [leaf("intro"), leaf("setup"), branch("more", [leaf("deep")])]), leaf("api", true), leaf("notes")]),
  branch("media", []),
  leaf("music"),
  branch("old", [leaf("older")], true),
  branch("src", [leaf("main"), leaf("test")]),
  leaf("read me"),
]
const towns = [branch("top", Array.from({ length: 40 }, (_, at) => leaf(`town${at}`)))]
const late = { media: [branch("photos", [leaf("cat")]), leaf("song")] }

const withChildren = (items, value, children) =>
  items.map((item) => (item.value === value ? { ...item, children } : { ...item, children: item.children && withChildren(item.children, value, children) }))
const less = (items, value) =>
  items.filter((item) => item.value !== value).map((item) => ({ ...item, children: item.children && less(item.children, value) }))

function Rows({ items, checkable }) {
  return items.map(({ value, disabled, children }) => (
    <TreeItem key={value} value={value} branch={children !== undefined} disabled={disabled} data-item={value}>
      <div data-part={value}>
        {children && <TreeItemIndicator data-part={`${value}>arrow`} />}
        {checkable && <TreeItemCheckbox data-part={`${value}>box`} />}
        <TreeItemLabel>{value}</TreeItemLabel>
      </div>
      {children && <TreeGroup><Rows items={children} checkable={checkable} /></TreeGroup>}
    </TreeItem>
  ))
}

function Page({ long, values: first = [], open = [], checks = [], parts, refuses, loads, slow, ...options }) {
  const [items, setItems] = useState(long ? towns : start)
  const [values, setValues] = useState(first)
  const [expanded, setExpanded] = useState(open)
  const [checked, setChecked] = useState(checks)
  const [current, setCurrent] = useState(options.current)
  const controller = useMemo(createTreeController, [])
  window.steps = {
    ...window.steps,
    take: (value) => setItems(less(items, value)),
    all: (way) => (way === "open" ? controller.expandAll() : controller.collapseAll()),
    show: (value) => controller.reveal(value),
    current: setCurrent,
    set: (value) => setValues([value]),
    expand: (value) => controller.expand(value),
    collapse: (value) => controller.collapse(value),
  }
  const change = (what, set) => (next, details) => {
    report(`${what} ${[].concat(next ?? []).join("+") || "-"} ${details.reason} ${details.reason === "imperative" ? "programmatic" : details.source.replace("programmatic", "virtual")}`)
    if (refuses) details.cancel()
    else set(next)
  }
  const load = (value, { signal }) => {
    report(`loads ${value}`)
    signal.addEventListener("abort", () => report(`stops ${value}`))
    return new Promise((done, fail) => {
      window.steps.loaded = (what) => (setItems((now) => withChildren(now, value, what === "empty" ? [] : late[value])), done())
      window.steps.failed = fail
    })
  }
  const act = (value) => {
    report(`runs ${value}`)
    if (slow) return new Promise((done) => (window.steps.finish = done))
  }
  return (
    <>
      <button data-part="before" data-item="before" />
      <Tree
        {...options} controller={controller} items={parts ? undefined : items} current={current} aria-label="Files" onAction={act} loadChildren={loads && load}
        value={options.mode === "multiple" ? values : (values[0] ?? null)} onValueChange={change("values", (next) => setValues([].concat(next ?? [])))}
        expanded={expanded} onExpandedChange={change("open", setExpanded)}
        checked={checked} onCheckedChange={change("checks", setChecked)}
      >
        <Rows items={items} checkable={options.checkable} />
      </Tree>
      <button data-part="after" data-item="after" />
    </>
  )
}

window.snapshot = () => {
  const tree = document.querySelector("[role=tree]")
  const named = (query) => [...tree.querySelectorAll(query)].map((item) => item.dataset.item)
  const list = (names) => names.join("+") || "-"
  return {
    focus: document.activeElement.dataset.item ?? "-",
    open: list(named("[aria-expanded=true]")),
    selected: list(named("[aria-selected=true]")),
    checked: list([...tree.querySelectorAll("[aria-checked=true], [aria-checked=mixed]")].map((item) => item.dataset.item + (item.ariaChecked === "mixed" ? "~" : ""))),
    busy: list(named("[aria-busy=true]").concat(named("[role=treeitem][data-failed]").map((name) => `${name} failed`))),
    scroll: rounded([tree.scrollTop]),
    events: reports.splice(0).sort().join("; ") || "-",
    said: takeSaid(),
  }
}

show(Page)
