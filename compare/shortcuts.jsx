import { useEffect } from "react"
import { registerShortcut, shortcuts } from "@ui-sdk/react/shortcuts"
import { report, show, takeReports } from "./page.jsx"

function Page({ list }) {
  useEffect(() => {
    for (const word of list) {
      const [action, keys, scope] = word.split(":")
      registerShortcut(keys, () => report(action), { scope })
    }
  }, [])
  window.steps = { scope: (state) => shortcuts.setScope("inbox", state === "on") }
  return null
}

window.snapshot = () => ({
  ran: takeReports(),
  list: shortcuts.list().map(({ hint }) => hint.replace(/[⁦⁩]/g, "")).join(", ") || "-",
})

show(Page)
