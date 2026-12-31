const act = (...steps) => `act ${JSON.stringify({ steps: steps.map(([ref, action, ...args]) => ({ ref, action, args })) })}`
const query = (input) => `query ${JSON.stringify(input)}`

const cases = [
  ["a button on a row", [act(["Remove", "press"]), "wait 300", act(["Jane Doe", "press"]), "wait 300", act(["Jane Doe", "press", "Delete"]), "wait 300", act(["Bo Li", "press", "Remove"], ["Remove", "press"]), "wait 800"]],
  ["a button in a popup", [act(["More", "press", "Share"]), "wait 800", act(["More", "press", "Print"]), "wait 800"]],
  ["a section and what is disabled", [act(["Details", "setOpen", true], ["Details", "setOpen", false], ["Locked", "setChecked", true]), "wait 800"]],
  ["several items of a list", [act(["Days", "setValue", ["Tuesday", "Friday"]], ["Days", "expect", ["Tuesday", "Friday"]]), "wait 800"]],
  ["a search", [query({ text: "remove" }), query({ text: "bo li" }), query({ within: "Months" }), "press days", query({ text: "tues", within: "Days" })]],
].map(([name, steps]) => [name, { animated: steps.some((step) => step.startsWith("wait")) }, steps])

export default { cases, style: "" }
