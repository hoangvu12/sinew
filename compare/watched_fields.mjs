const oct20 = "Tuesday, October 20, 2026"
const oct23 = "Friday, October 23, 2026"

const cases = [
  ["a person fills in the fields", {}, ["press price", "key Control+a", "type 12", "key Tab", "press up", "press password", "type ab", "press code", "type 123", "type 4", "press email", "type a", "press note", "type b", "key Enter"]],
  ["a person picks a day", {}, ["press day:26-10-20", "press next", "press day:26-11-03"]],
  ["an agent fills in the fields", { animated: true }, [`act Price|setValue|20; Password|setValue|s3; Code|setValue|1234; Email|setValue|bo; Note|setValue|one/two; Day|setValue|${oct20}`, "wait 1500", "act Password|expect|s3", "wait 300", "act Price|setValue|20", "wait 300", "act Price|setValue|-7", "wait 300", "act Price|expect|20", "wait 300"]],
  ["an agent picks a range of days", { range: true, animated: true }, [`act Day|setValue|${oct20}|${oct23}`, "wait 500"]],
  ["what an open dialog covers", { animated: true }, ["press edit", "act Save|press", "wait 300", "act Price|setValue|7", "wait 300", "act Nothing|press", "wait 300", "act Title|setValue|Plan; Apply|press", "wait 800"]],
]

const style = `
  button, input, textarea { width: 60px; height: 24px; padding: 0; border: 0; }
  table { border-collapse: collapse; table-layout: fixed; width: 210px; }
  th, td, td button { width: 30px; height: 22px; padding: 0; overflow: hidden; font-size: 8px; }
  h2 { margin: 0; font-size: 13px; }
  [data-part=box] { position: fixed; inset: 0; margin: auto; width: 200px; height: 120px; padding: 0; border: 0; }
  [data-part=code] { display: flex; height: 24px; width: 80px; }
`

export default { cases, style }
