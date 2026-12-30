import { createInputHistory } from "./ui-sdk/packages/core/src/foundation/text/input-history"

function shownAfterEach(steps, isKeyed) {
  let entries = ["one", "two", "three"]
  let shown = "new"
  let isRefused = false
  const write = (value) => {
    if (isRefused) return false
    shown = value
  }
  const history = createInputHistory({ entries: () => entries, read: () => shown, write, getEntryKey: isKeyed ? (entry) => entry : undefined })
  const press = (key) => history.keydown({ key: `Arrow${key.split("+").at(-1)}`, shiftKey: key.startsWith("Shift"), preventDefault() {} })
  const texts = steps.split(" ").map((step) => {
    if (step === "send") [entries, shown] = [[...entries, shown], ""]
    else if (step === "reset") history.reset()
    else if (step === "forget") entries = entries.slice(1)
    else if (step.startsWith("+")) shown += step.slice(1)
    else {
      isRefused = step.startsWith("refused")
      press(step.replace("refused", ""))
    }
    return shown || "-"
  })
  return texts.join(" ")
}

export default {
  table: {
    plain: {
      answer: (steps) => shownAfterEach(steps, false),
      rows: [["Up Up Up Up Down Down Down Down"], ["Up +! Up Down Down"], ["Up +! send Up Up"], ["Up refusedUp Up"], ["Shift+Up Up"], ["Up +! reset Up"]],
    },
    keyed: { answer: (steps) => shownAfterEach(steps, true), rows: [["Up Up forget Up Down"], ["Up +! Up forget Down Down"], ["Up Up Up forget Up"]] },
  },
}
