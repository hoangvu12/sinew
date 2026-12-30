const cases = [
  ["arrows check, skip what is disabled and go around", {}, ["key Tab", "key Tab", "key Enter", "key ArrowDown", "key ArrowRight", "key ArrowDown", "key ArrowLeft", "key ArrowUp", "key Home", "key Tab", "key Shift+Tab", "key Shift+Tab", "press large", "press small", "press small"]],
  ["read only", { value: "medium", readOnly: true }, ["key Tab", "key Tab", "key ArrowDown", "key Space", "press small", "key Tab", "key Shift+Tab"]],
  ["disabled", { defaultValue: "medium", disabled: true }, ["press small", "press before", "key Tab"]],
  ["segments right to left, stopping at the ends", { segmented: true, loop: false, rtl: true }, ["key Tab", "key Tab", "key Space", "key ArrowRight", "key ArrowLeft", "key ArrowLeft", "key ArrowLeft", "press medium"]],
]

const style = `
  [data-part] { width: 60px; height: 30px; padding: 0; border: 0; }
  [data-part=group] { position: absolute; inset-inline-start: 40px; top: 100px; display: flex; width: 240px; }
  [data-part=before], [data-part=after] { position: absolute; inset-inline-start: 0; top: 0; }
  [data-part=after] { top: 400px; }
  [role=presentation] { position: absolute; }
`

export default { cases, style }
