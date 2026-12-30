const cases = [
  ["one at a time", {}, ["press one", "key Tab", "key Enter", "key Tab", "key Space", "key ArrowUp", "key Space", "press two", "all open"]],
  ["one stays open", { collapsible: false, defaultValue: ["one"] }, ["press one", "press three", "all close"]],
  ["several at once", { multiple: true }, ["press three", "press one", "press three", "all open", "one two", "press one", "all close"]],
  ["disabled", { disabled: true }, ["key Tab", "key Tab", "key Enter", "press three"]],
  ["a collapsible", { alone: true }, ["press alone", "key Space", "key Enter"]],
  ["a disabled collapsible", { alone: true, stuck: true }, ["press alone", "key Enter"]],
]

const style = `
  [data-part] { display: block; width: 60px; height: 24px; padding: 0; border: 0; }
  h3 { margin: 0; }
`

export default { cases, style }
