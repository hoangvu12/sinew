import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { setPlatform } from "./ui-sdk/packages/core/src/foundation/platform/platform"
import { setAnnouncer } from "./ui-sdk/packages/core/src/foundation/platform/announce"

const reports = []
const said = []
setAnnouncer((text) => said.push(text))

export const report = (text) => reports.push(text)
export const takeReports = () => reports.splice(0).join("; ") || "-"
export const takeSaid = () => said.splice(0).join("; ") || "-"
export const rounded = (numbers) => numbers.map(Math.round).join(",")
export const partOf = (element) => element?.closest("[data-part]")?.dataset.part ?? "-"

export function checkedWord(name) {
  const part = document.querySelector(`[data-part=${name}]`)
  return part.getAttribute("aria-checked") + (part.getAttribute("aria-readonly") ? " read-only" : "")
}

export function show(Page) {
  window.start = ({ platform = "other", ...settings }) => {
    setPlatform(platform)
    flushSync(() => createRoot(document.getElementById("app")).render(<Page {...settings} />))
  }
}
