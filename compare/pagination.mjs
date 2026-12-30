const cases = [
  ["steps and pages", { pageCount: 10 }, ["press previous", "press next", "press page:3", "press page:4", "press page:4", "key Tab", "key Enter", "press last", "press next", "key Space", "press previous", "press first"]],
  ["disabled", { pageCount: 3, defaultPage: 2, disabled: true }, ["press next", "press page:3"]],
]

const style = `
  [data-part=list] { display: flex; margin: 0; padding: 0; list-style: none; }
  button, li { width: 40px; height: 24px; padding: 0; border: 0; }
`

export default { cases, style }
