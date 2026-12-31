import { ScrollArea, ScrollAreaContent, ScrollAreaViewport } from "@ui-sdk/react/scroll-area"
import { partOf, show } from "./page.jsx"

const names = (count, name) => Array.from({ length: count }, (_, at) => `${name}${at + 1}`)

function Frame({ area, wide, children }) {
  const style = { width: 200, height: 200, position: "absolute", left: 40, top: 40 }
  if (!area) return <div data-part="frame" style={{ ...style, overflow: "auto", scrollbarWidth: "none" }}>{children}</div>
  return (
    <ScrollArea style={style}>
      <ScrollAreaViewport data-part="frame" style={{ height: "100%" }}>
        <ScrollAreaContent style={{ width: wide ? 600 : undefined }}>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
    </ScrollArea>
  )
}

function Page({ area, wide, nested, folded, tall }) {
  const button = (name) => <button key={name} data-part={name} disabled={name === "b7"} style={{ height: name === "b4" && tall ? 300 : undefined }} />
  window.steps = {
    focus: (name) => document.querySelector(`[data-part=${name}]`).focus(),
    show: (name) => document.querySelector(`[data-part=${name}]`).scrollIntoView({ block: "nearest", inline: "nearest" }),
    scroll: (top) => (document.querySelector("[data-part=frame]").scrollTop = Number(top)),
  }
  return (
    <>
      {button("before")}
      <Frame area={area} wide={wide}>
        <div data-part="list" data-wide={wide ? "" : undefined}>
          {names(12, "b").map(button)}
          {nested && <div data-part="inner">{names(8, "i").map(button)}</div>}
          {folded && <div style={{ height: 0 }}><div hidden>{button("folded")}</div></div>}
        </div>
      </Frame>
      {button("after")}
    </>
  )
}

window.snapshot = () => {
  const frame = document.querySelector("[data-part=frame]")
  const inner = document.querySelector("[data-part=inner]")
  return {
    focus: partOf(document.activeElement),
    frame: `${Math.round(frame.scrollLeft)},${Math.round(frame.scrollTop)}`,
    inner: inner ? Math.round(inner.scrollTop) : "-",
  }
}

show(Page)
