import { createToaster, Toast, ToastAction, ToastClose, ToastDescription, ToastProgress, ToastRegion, ToastTitle } from "@ui-sdk/react/toast"
import { partOf, report, rounded, show, takeReports, takeSaid } from "./page.jsx"

let toaster
let finish
let kept = ""
let hasBar = false

const work = () => new Promise((resolve, reject) => (finish = { ok: resolve, failed: () => reject(new Error("offline")) }))
const known = {
  one: { title: "One" },
  two: { title: "Two.", description: "More" },
  three: { title: "Three" },
  four: { title: "Four" },
  quick: { title: "Quick", duration: 700 },
  brief: { title: "Brief", duration: 400 },
  undo: { title: "Gone", action: { label: "Undo", onAction: () => report("undo") } },
  copy: { title: "Link", action: { label: "Copy", dismiss: false, onAction: () => report("copy") } },
  slow: { title: "Gone", duration: 700, action: { label: "Undo", onAction: () => (report("undo"), work()) } },
  firm: { title: "Firm", dismissible: false },
  broken: { title: "Broken", type: "error" },
  busy: { title: "Saving", type: "loading" },
}
const changes = {
  title: { title: "New" },
  saved: { title: "Saved", type: "success" },
  short: { duration: 400 },
}

const tell = (id, toast) => toaster({ id, ...toast, onDismiss: (details) => (id === kept ? details.cancel() : report(`${id} ${details.reason}`)) })

window.steps = {
  show: (names) => names.split(",").forEach((id) => tell(id, known[id])),
  again: (id) => tell(id, { description: "More" }),
  update: (rest) => report(String(toaster.update(rest.split(",")[0], changes[rest.split(",")[1]]))),
  dismiss: (id) => toaster.dismiss(id || undefined),
  finish: (how) => finish[how](),
  keep: (id) => (kept = id),
}

function Page({ side, align, duration, maxVisible, expanded, pauseOnHover, pauseOnWindowBlur, bar }) {
  toaster ??= createToaster({ duration })
  hasBar = bar
  return (
    <>
      <button data-part="before" />
      <button data-part="after" />
      <ToastRegion data-part="region" {...{ toaster, side, align, maxVisible, expanded, pauseOnHover, pauseOnWindowBlur }}>
        {({ id }) => (
          <Toast data-part={id}>
            <ToastTitle />
            <ToastDescription />
            <ToastProgress />
            <ToastAction data-part={`${id}-action`} />
            <ToastClose data-part={`${id}-close`} />
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

const words = (part) => {
  const button = part.querySelector("[data-slot=toast-action]")
  return [
    ...["front", "paused", "swiping"].filter((word) => part.hasAttribute(`data-${word}`)),
    ...(part.hasAttribute("data-ending-style") ? ["leaving"] : []),
    ...(button?.hasAttribute("data-pending") ? ["pending"] : []),
  ]
}

const quarters = () => Math.floor(document.querySelector("[data-slot=toast-progress]").getAnimations()[0].effect.getComputedTiming().progress * 4)

window.snapshot = () => ({
  toasts: [...document.querySelectorAll("[data-slot=toast]")].map((part) => {
    const { x, y, height } = part.getBoundingClientRect()
    return [part.dataset.part, rounded([x, y, height]), ...words(part)].join(" ")
  }).concat(hasBar ? `gone ${quarters()}` : []).join("; ") || "-",
  region: document.querySelector("[data-part=region]").hasAttribute("data-expanded") ? "expanded" : "-",
  focus: partOf(document.activeElement),
  said: takeSaid(),
  events: takeReports(),
})

show(Page)
