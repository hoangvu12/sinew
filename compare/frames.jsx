const drawn = window.requestAnimationFrame.bind(window)
let waiting = []

export function holdFrames() {
  window.requestAnimationFrame = (run) => (/^tick/.test(run.name) ? waiting.push(run) : drawn(run))
  window.cancelAnimationFrame = () => (waiting = [])
  performance.now = () => 0
}

export function frames(count) {
  for (let frame = 0; frame < count; frame += 1) waiting.splice(0).forEach((run) => run())
}
