const cases = [
  ["back and forward", {}, ["press wifi", "press Team", "press Large", "seek 1", "wait 300", "seek 3", "wait 300", "seek 0", "wait 300"]],
  ["what is one entry", {}, ["press name", "key End", "type bo", "press Team", "press Large", "press Free", "key ArrowRight", "key ArrowRight"]],
  ["a change after going back", {}, ["press wifi", "press Team", "seek 1", "wait 300", "press Large", "clear", "wait 100"]],
  ["taking back what an agent did", {}, ["press wifi", "act Plan|setValue|Team", "wait 300", "act Name|setValue|Bo", "wait 300", "press Large", "undo agent", "wait 500"]],
  ["several items", {}, ["press days", "press Friday", "press Tuesday", "key Escape", "seek 1", "wait 500"]],
  ["a person is faster", { asks: true }, ["press wifi", "press Team", "seek 0", "wait 200", "press Large", "answer yes", "wait 300", "answer yes", "wait 300"]],
  ["a secret", { secret: true }, ["press name", "key End", "type b", "seek 0", "wait 300"]],
  ["trying values", {}, ["stage Wifi|checked|true; Nothing|value|1; Days|value|Friday; Name|value|Bo", "wait 1000", "revert", "wait 1000", "act Wifi|setChecked|true", "wait 300", "revert", "wait 300"]],
].map(([name, settings, steps]) => [name, { ...settings, animated: steps.some((step) => step.startsWith("wait")) }, steps])

const style = `
  [data-part=wifi], [data-part=plan], [data-part=days], [data-part=name] { position: absolute; left: 20px; height: 24px; padding: 0; border: 0; margin: 0; }
  [data-part=wifi] { top: 20px; width: 60px; }
  [data-part=plan] { top: 60px; display: flex; }
  [data-part=days] { top: 100px; width: 200px; }
  [data-part=name] { top: 140px; width: 200px; font: 13px sans-serif; }
  [role=radio] { width: 60px; height: 24px; padding: 0; border: 0; }
`

export default { cases, style }
