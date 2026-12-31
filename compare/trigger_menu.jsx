import { useState } from "react"
import {
  createTriggerMenuController, TriggerMenu, TriggerMenuContent, TriggerMenuEmpty, TriggerMenuGroup, TriggerMenuGroupLabel, TriggerMenuHint,
  TriggerMenuInput, TriggerMenuItem, TriggerMenuList, TriggerMenuStatus,
} from "@ui-sdk/react/trigger-menu"
import { createTokenInputController, fromText, TokenInput, TokenInputEditor } from "./ui-sdk/packages/react/src/token-input"
import { Textarea } from "./ui-sdk/packages/react/src/textarea"
import { partOf, report, show, takeReports, takeSaid } from "./page.jsx"

const item = (value, more) => ({ value, label: value[0].toUpperCase() + value.slice(1), ...more })
const people = [item("ana"), item("andrew"), item("anton", { disabled: true }), item("ben", { keywords: ["admin"] })]
const team = [{ type: "group", label: "Team", items: [item("ana", { disabled: true }), people[1]] }, { type: "group", label: "Guests", items: people.slice(2) }]
const commands = [
  item("clear", { after: "submit" }),
  item("model", { arguments: [{ name: "name", required: true, allowCustomValue: false, items: [item("opus"), item("sonnet")] }, { name: "effort", hint: "low or high" }] }),
  item("note", { arguments: [{ name: "text", required: true }] }),
  item("go", { arguments: [{ name: "place", items: [item("home"), item("work")] }, { name: "when", items: [item("now")] }] }),
  item("ask", { after: "continue" }),
]
const menu = createTriggerMenuController()
const tokens = createTokenInputController()
const said = []
const waiting = {}

function Page({ grouped, tokens: hasTokens, text = "", empty, refuse, prevent, slow, loads, many, animated, lines, sends, ...options }) {
  const names = grouped ? team : many ? Array.from({ length: 30 }, (_, at) => item(`person${at}`)) : people
  window.steps = {
    results: (list) => waiting.done(list.split(",").filter(Boolean).map((name) => item(name))),
    late: (value) => waiting.late([item(value)]),
    open: (trigger) => { menu.open(trigger ? { trigger } : {}) },
    close: () => menu.close(),
    choose: (value) => menu.choose(value),
    insert: (content) => menu.insert(content),
    finish: (label) => waiting.done(label ? { label } : undefined),
    fail: () => waiting.fail(new Error("no")),
  }
  const row = (one) => (
    <TriggerMenuItem key={one.value} value={one.value} label={one.label} keywords={one.keywords} disabled={one.disabled} data-part={`item:${one.value}`}>{one.label}</TriggerMenuItem>
  )
  const editor = lines ? <Textarea defaultValue={text} submitShortcut={sends} className="lines" /> : <input defaultValue={text} />
  const field = hasTokens ? <TokenInputEditor aria-label="Message" data-part="input" /> : <TriggerMenuInput render={editor} aria-label="Message" data-part="input" />
  const list = (
    <TriggerMenu
      {...options} controller={menu}
      triggers={[
        { char: "@", items: loads ? (query) => { report(`load ${query || "-"}`); return new Promise((done, fail) => Object.assign(waiting, { late: waiting.done, done, fail })) } : names },
        { char: "#", boundary: "anywhere", spaces: 2, maxVisible: 2, type: "tag", items: [item("next week"), item("next month"), item("news")] },
        { char: "/", boundary: lines ? "line" : "start", items: commands },
        { char: "[[", spaces: true, pattern: /[\p{L}:]/u, maxLength: 6, items: [item("plan:a"), item("plan:b")], insert: (one) => `[[${one.label}]]` },
      ]}
      onOpenChange={(open, details) => {
        report(!open && menu.getMatch() ? "close" : `${open ? "open" : "close"} ${details.reason}`)
        if (open && refuse) details.cancel()
      }}
      onQueryChange={(query, { reason, argument }) => report(`query ${query || "-"} ${reason}${argument ? ` ${argument}` : ""}`)}
      onSelect={(value, details) => {
        report(`choose ${details.trigger} ${value} ${details.match.query || "-"} ${details.match.start}-${details.match.end}${Object.entries(details.arguments).map(([name, text]) => ` ${name}=${text}`).join("")}`)
        if (value === prevent) details.preventDefault()
        if (value === slow) return new Promise((done, fail) => Object.assign(waiting, { done, fail }))
      }}
    >
      {field}
      <TriggerMenuStatus data-part="status" />
      <TriggerMenuHint data-part="hint" />
      <TriggerMenuContent data-part="list" className={animated ? "animated" : ""}>
        <TriggerMenuList data-part="rows">
          {(state) => state.items.map((one) => one.type === "group" ? (
            <TriggerMenuGroup key={one.label}>
              <TriggerMenuGroupLabel data-part={`heading:${one.label}`}>{one.label}</TriggerMenuGroupLabel>
              {one.items.map(row)}
            </TriggerMenuGroup>
          ) : row(one))}
        </TriggerMenuList>
        {empty && <TriggerMenuEmpty data-part="empty">none</TriggerMenuEmpty>}
      </TriggerMenuContent>
    </TriggerMenu>
  )
  return (
    <>
      <button data-part="before" />
      <form data-part="line" onSubmit={(event) => { event.preventDefault(); report("submit") }}>
        {hasTokens ? <TokenInput controller={tokens} defaultValue={fromText(text)}>{list}</TokenInput> : list}
      </form>
      <input data-part="other" />
      <button data-part="after" />
    </>
  )
}

const part = (name) => document.querySelector(`[data-part="${name}"]`)
const nameOf = (element) => partOf(element).replace("item:", "")

new MutationObserver((changes) => {
  const region = part("status")
  if (region?.textContent && changes.some((change) => region.contains(change.target))) said.push(region.textContent.trim())
}).observe(document.getElementById("app"), { childList: true, characterData: true, subtree: true })

const letter = () => {
  if (part("input").className === "lines") return 7
  const ruler = document.createElement("canvas").getContext("2d")
  ruler.font = "20px monospace"
  return ruler.measureText("m").width
}

window.snapshot = () => {
  const input = part("input")
  const isShown = !!part("list")
  const isOpen = isShown && !part("list").hasAttribute("data-closed")
  const rect = isOpen && part("list").getBoundingClientRect()
  const rows = isShown ? [...part("rows").querySelectorAll("[data-part]")].filter((row) => !row.closest("[hidden]")).map((row) => `${nameOf(row)}${row.hasAttribute("data-disabled") ? "x" : ""}`) : []
  const hint = part("hint")
  const isFocused = input === document.activeElement
  const parts = input.value === undefined ? tokens.getValue() : [input.value]
  const caret = input.value === undefined ? tokens.editor.selection() : { start: input.selectionStart, end: input.selectionEnd }
  return {
    open: isOpen ? "open" : "closed",
    focus: partOf(document.activeElement),
    highlighted: isOpen ? nameOf(document.querySelector("[data-highlighted]")) : "-",
    text: parts.map((one) => (typeof one === "string" ? one : `<${one.type} ${one.label}${one.status === "pending" ? "…" : ""}>`)).join("").replaceAll("\n", "\\") || "-",
    caret: isFocused && caret ? `${caret.start},${caret.end}` : "-",
    rows: rows.join(",") || (isOpen && part("empty")?.textContent || "-"),
    scroll: isOpen ? Math.round(part("rows").scrollTop) : 0,
    popup: rect ? `${Math.round((rect.x - 40) / letter())},${Math.round(rect.y)},${Math.round(rect.width)},${Math.round(rect.height)}` : "-",
    hint: hint ? `${hint.textContent} at ${Math.round((hint.getBoundingClientRect().x - 40) / letter())}` : "-",
    said: [...said.splice(0), takeSaid().split("; ").pop()].filter((text) => text !== "-").join("; ") || "-",
    events: takeReports(),
  }
}

show(Page)
