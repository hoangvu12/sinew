const cases = [
  ["a person opens and checks", {}, ["press docs>arrow", "press notes>box", "press guide", "key Space", "key ArrowLeft", "key ArrowLeft", "press page>arrow", "press reply>arrow", "press page>arrow"]],
  ["a tree without picking", { mode: "none", checkStrategy: "trunk", open: ["docs"] }, ["press guide", "press docs>box", "press notes>box", "act Files|collapse|Guide", "wait 500"]],
  ["an agent opens and closes", { open: ["docs", "guide"] }, ["act Files|expand|Music", "wait 800", "act Files|collapse|Guide; Files|collapse|Docs", "wait 800", "act Files|setExpanded|Docs|Guide", "wait 800", "act Files|expandAll", "wait 800", "act Files|collapseAll", "wait 800", "act Files|expandAll", "wait 800", "act Trace|expand|Page; Trace|expand|Reply", "wait 800", "act Trace|collapse|Page", "wait 800"]],
  ["an agent opens and closes what is out of sight", { open: ["guide"] }, ["act Files|collapse|Guide", "wait 800", "act Trace|expand|Reply", "wait 800"]],
  ["an agent checks", { open: ["docs", "guide"], checks: ["intro"] }, ["act Files|setChecked|Notes", "wait 800", "act Files|setChecked|Intro|Song", "wait 800", "act Files|setChecked", "wait 800"]],
  ["an agent checks folders", { checkStrategy: "trunk", checks: ["docs"] }, ["act Files|setChecked|Notes", "wait 800", "act Files|setChecked|Docs", "wait 800"]],
  ["an agent checks one by one", { checkStrategy: "independent", open: ["docs", "guide"], checks: ["guide"] }, ["act Files|setChecked|Intro|Setup", "wait 800"]],
  ["from right to left", { rtl: true }, ["act Files|expand|Docs; Files|collapse|Docs; Trace|expand|Page", "wait 900"]],
  ["what an agent can't do", { open: ["docs"] }, ["act Files|setExpanded|License", "wait 500", "act Files|expand|Mars", "wait 500", "act Files|setExpanded|Docs", "wait 500", "act Trace|setChecked|Page", "wait 500"]],
]

export const style = `
  [role=tree], [role=treegrid] { margin: 0; padding: 0; border: 0; width: 200px; outline: 0; }
  [role=row], [role=treeitem] > [data-part] { display: flex; height: 24px; }
  [role=row][hidden] { display: none; }
  [role=rowheader] { display: flex; }
  [data-part$=arrow], [data-part$=box] { width: 20px; height: 24px; }
`

export default { cases, style }
