import { createLocalStorage, createPreference } from "@ui-sdk/core"

const storage = createLocalStorage("density")
let preference

function open() {
  preference = createPreference({ values: ["compact", "cozy", "roomy"], defaultValue: "cozy", attribute: "data-density", storage })
  preference.subscribe(() => {})
}

window.steps = {
  set: (value) => preference.set(value),
  again: open,
  elsewhere(value) {
    if (window.isBlocked) return
    if (value) localStorage.setItem("density", value)
    else localStorage.removeItem("density")
    window.dispatchEvent(new StorageEvent("storage", { key: "density", storageArea: localStorage }))
  },
}

window.snapshot = () => ({ value: preference.get().value, saved: storage.get() ?? "-" })

window.start = ({ blocked }) => {
  window.isBlocked = blocked
  if (blocked) Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked") } })
  open()
}
