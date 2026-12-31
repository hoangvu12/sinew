let now = 16
const moving = new Map()

performance.now = () => now
Object.defineProperty(Event.prototype, "timeStamp", { get: () => now })

const frame = window.requestAnimationFrame.bind(window)
let isFrameDue = false
window.requestAnimationFrame = (run) => {
  isFrameDue = true
  return frame(() => run(now))
}

const media = window.matchMedia.bind(window)
window.matchMedia = (query) => (query.includes("reduced-motion") ? Object.defineProperty(new EventTarget(), "matches", { get: () => Boolean(window.hasLessMotion) }) : media(query))

function seek(animation) {
  const start = moving.get(animation)
  const { endTime } = animation.effect.getComputedTiming()
  if (now - start < endTime) return (animation.currentTime = now - start)
  moving.delete(animation)
  isFrameDue = true
  animation.finish()
}

const animate = Element.prototype.animate
Element.prototype.animate = function (...given) {
  const animation = animate.apply(this, given)
  animation.pause()
  const cancel = animation.cancel.bind(animation)
  animation.cancel = () => {
    moving.delete(animation)
    cancel()
  }
  Object.defineProperty(animation, "startTime", {
    get: () => moving.get(animation) ?? null,
    set(start) {
      moving.set(animation, start)
      seek(animation)
    },
  })
  const state = Object.getOwnPropertyDescriptor(Animation.prototype, "playState").get
  Object.defineProperty(animation, "playState", { get: () => (moving.has(animation) ? "running" : state.call(animation)) })
  return animation
}

const waiting = new Map()
const [wait, forget] = [window.setTimeout.bind(window), window.clearTimeout.bind(window)]
window.setTimeout = (run, ms = 0) => {
  if (ms < 50) return wait(run, ms)
  const id = `at ${now + ms} ${waiting.size}`
  waiting.set(id, { run, due: now + ms })
  return id
}
window.clearTimeout = (id) => waiting.delete(id) || forget(id)

window.pass = async (ms) => {
  now += ms
  for (const animation of [...moving.keys()]) seek(animation)
  for (const [id, { run, due }] of [...waiting]) if (due <= now && waiting.delete(id)) run()
  for (let frames = 0; isFrameDue && frames < 3; frames++) {
    isFrameDue = false
    await new Promise(frame)
  }
}

window.mouse = [0, 0]
window.addEventListener("pointermove", (event) => (window.mouse = [event.clientX, event.clientY]), true)
