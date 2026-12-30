const cases = [
  ["a choice is saved, and back when the app opens again", {}, ["set compact", "set huge", "again", "set cozy", "again"]],
  ["another copy of the app saves a choice, or removes it", {}, ["elsewhere roomy", "elsewhere huge", "elsewhere compact", "elsewhere "]],
  ["a choice that can't be saved stays until the app closes", { blocked: true }, ["set compact", "elsewhere ", "again"]],
]

export default { cases, style: "", origin: "http://sinew.test/" }
