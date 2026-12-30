import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

let scheme

function open() {
  scheme = createColorScheme({ storage: createLocalStorage("color-scheme") })
  scheme.subscribe(() => {})
}

window.steps = { set: (value) => scheme.set(value), again: open }

window.snapshot = () => ({ value: scheme.get().value, resolved: scheme.get().resolved })

window.start = open
