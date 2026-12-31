const cases = [
  ["a person picks", {}, ["press lemon", "press apple", "key Space", "press docs>arrow", "press notes", "press docs>arrow", "press music", "press page>arrow", "press reply", "press page>arrow", "press paint", "press h2"]],
  ["the app picks", {}, ["press melon", "press music", "press h3", "empty", "show paint"]],
]

export const style = `
  [role=listbox], [role=tree], [role=treegrid] { margin: 0; padding: 0; border: 0; width: 200px; outline: 0; }
  [role=option], [role=row], [role=treeitem] > [data-part] { display: flex; height: 24px; }
  [role=row][hidden] { display: none; }
  [role=rowheader] { display: flex; }
  [data-part$=arrow] { width: 20px; height: 24px; }
`

export default { cases, style }
