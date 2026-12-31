import { createAgent } from "@ui-sdk/react/agent"
import { observe } from "@ui-sdk/react/observe"
import { Tree, TreeGroup, TreeItem, TreeItemCheckbox, TreeItemIndicator, TreeItemLabel } from "@ui-sdk/react/tree"
import { Waterfall, WaterfallIndicator, WaterfallRow, WaterfallRowHeader } from "@ui-sdk/react/waterfall"
import { show } from "./page.jsx"

const titled = (value) => value.charAt(0).toUpperCase() + value.slice(1)
const item = (value, children) => ({ value, label: titled(value), children })
const files = [item("docs", [item("guide", [item("intro"), item("setup")]), item("notes")]), item("music", [item("song")]), item("license")]
const span = (value, start, duration, children) => ({ ...item(value, children), start, duration })
const trace = [span("page", 0, 9, [span("reply", 1, 5, [span("body", 2, 3)])]), span("paint", 9, 2)]

function Files({ items, checkable }) {
  return items.map(({ value, children }) => (
    <TreeItem key={value} value={value} branch={children !== undefined}>
      <div data-part={value}>
        <TreeItemLabel>{titled(value)}</TreeItemLabel>
        {children && <TreeItemIndicator data-part={`${value}>arrow`} />}
        {checkable && <TreeItemCheckbox data-part={`${value}>box`} />}
      </div>
      {children && <TreeGroup><Files items={children} checkable={checkable} /></TreeGroup>}
    </TreeItem>
  ))
}

function Page({ mode, checkStrategy, open = [], checks = [], rtl }) {
  const rows = (list) => list.flatMap((one) => [one, ...rows(one.children ?? [])])
  return (
    <>
      <Tree aria-label="Files" items={files} mode={mode} checkable checkStrategy={checkStrategy} defaultExpanded={open} defaultChecked={checks} data-part="files">
        <Files items={files} checkable />
      </Tree>
      <Waterfall aria-label="Trace" items={trace} data-part="trace">
        {rows(trace).map(({ value }) => (
          <WaterfallRow key={value} value={value} data-part={value}>
            <WaterfallRowHeader>{titled(value)}<WaterfallIndicator data-part={`${value}>arrow`} /></WaterfallRowHeader>
          </WaterfallRow>
        ))}
      </Waterfall>
    </>
  )
}

const word = (value) => [].concat(value ?? "").map(titled).join(", ")

show(Page)

const start = window.start
let agent
let told = []
let hasAsked = false
window.start = (settings) => {
  if (settings.rtl) document.documentElement.dir = "rtl"
  agent = createAgent()
  observe(({ label, key, previous, value, reason, source }) => told.push(`${label} ${key} ${word(previous)}>${word(value)} ${reason} ${source}`))
  start(settings)
}

const labels = (text) => text.replace(/\["(.*?)"\]|"([a-z]+)"/g, (_, listed, alone) => `"${titled(listed ?? alone)}"`).replace("waterfall", "choice")
const said = (result) => result.ok
  ? `done${result.steps.map((step) => typeof step.result === "string" ? ` [${labels(step.result)}]` : "").join("")}`
  : `step ${result.error.step} failed: ${labels(result.error.message)}`

window.steps = {
  act: (rest) => {
    told = []
    hasAsked = true
    const steps = rest.split("; ").map((line) => {
      const [ref, action, ...args] = line.split("|")
      return { ref, action, args: /^set/.test(action) && args.length !== 1 ? [args] : args }
    })
    agent.act({ steps }).then((result) => told.push(said(result)))
  },
}

window.snapshot = () => {
  if (!hasAsked) return { told: told.splice(0).join("; ") || "-" }
  hasAsked = false
  return { told: "-" }
}
