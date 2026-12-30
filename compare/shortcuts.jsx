import { useEffect } from "react"
import { registerShortcut, shortcuts } from "@ui-sdk/react/shortcuts"
import { Dialog, DialogContent } from "@ui-sdk/react/dialog"
import { report, show, takeReports } from "./page.jsx"

const register = (word, options = {}) => {
  const [action, keys, scope] = word.split(":")
  return registerShortcut(keys, () => report(action), { scope: scope || undefined, repeat: true, ...options })
}

function Inside({ list }) {
  useEffect(() => {
    const stops = list.map((word) => register(word, { layer: () => document.querySelector("[data-part=popup]") }))
    return () => stops.forEach((stop) => stop())
  }, [])
  return null
}

function Page({ list, popup }) {
  useEffect(() => list.forEach((word) => register(word)), [])
  window.steps = { scope: (state) => shortcuts.setScope("inbox", state === "on") }
  return (
    <>
      <input data-part="field" />
      {popup && <Dialog open><DialogContent data-part="popup"><Inside list={popup} /></DialogContent></Dialog>}
    </>
  )
}

window.snapshot = () => ({
  ran: takeReports(),
  field: document.querySelector("[data-part=field]").value || "-",
  list: shortcuts.list().map(({ hint }) => hint.replace(/[⁦⁩]/g, "")).join(", ") || "-",
})

show(Page)
