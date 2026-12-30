import { useState } from "react"
import { flushSync } from "react-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar"
import { report, show, takeReports } from "./page.jsx"

let isComplete = false
let width = 0
Object.defineProperty(HTMLImageElement.prototype, "complete", { get: () => isComplete })
Object.defineProperty(HTMLImageElement.prototype, "naturalWidth", { get: () => width })
for (const event of ["load", "error"]) window.addEventListener(event, (own) => own.isTrusted && own.stopImmediatePropagation(), true)

function finish(event, nextWidth) {
  isComplete = true
  width = nextWidth
  document.querySelector("img").dispatchEvent(new Event(event))
}

function Page({ delay }) {
  const [source, setSource] = useState()
  window.steps = {
    source(next) {
      isComplete = false
      flushSync(() => setSource(`data:,${next}`))
    },
    loads: () => finish("load", 10),
    fails: () => finish("error", 0),
    remove: () => setSource(undefined),
  }
  return (
    <Avatar data-part="avatar" onLoadingStatusChange={(status, { reason }) => report(`${status} ${reason}`)}>
      {source && <AvatarImage src={source} alt="Ada" />}
      <AvatarFallback delay={delay} data-part="fallback">AL</AvatarFallback>
    </Avatar>
  )
}

window.snapshot = () => ({
  image: document.querySelector("img:not([aria-hidden])") ? "image" : "-",
  fallback: document.querySelector("[data-part=fallback]") ? "fallback" : "-",
  events: takeReports(),
})

show(Page)
