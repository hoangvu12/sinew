import { bindHold, bindRepeat } from "@ui-sdk/core"
import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { partOf, report, show, takeReports } from "./page.jsx"

function Page({ repeat, stopAt }) {
  const [disabled, setDisabled] = useState(false)
  const isDisabled = useRef(false)
  const [holdPart, stepPart] = [useRef(), useRef()]
  isDisabled.current = disabled
  window.steps = { disable: () => flushSync(() => setDisabled(true)) }
  useEffect(() => {
    const goesOn = ({ count }) => count !== stopAt
    bindHold(holdPart.current, {
      repeat,
      disabled: () => isDisabled.current,
      onPress: ({ input }) => report(`press ${input}`),
      onHold: (details) => (report(`held ${details.count}`), goesOn(details)),
      onEnd: ({ held, canceled }) => report(`end${held ? " held" : ""}${canceled ? " canceled" : ""}`),
    })
    bindRepeat(stepPart.current, {
      repeat: 200,
      onStep: (details) => (report(`step ${details.count} ${details.input}`), goesOn(details)),
      onEnd: ({ input, count }) => input !== "click" && report(`end ${count}`),
    })
  }, [])
  return (
    <>
      <button ref={holdPart} data-part="hold" onClick={() => disabled || report("click")} />
      <button ref={stepPart} data-part="step" />
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const hold = document.querySelector("[data-part=hold]")
  return {
    press: hold.hasAttribute("data-held") ? "held" : hold.hasAttribute("data-holding") ? "pressed" : "-",
    focus: partOf(document.activeElement),
    events: takeReports(),
  }
}

show(Page)
