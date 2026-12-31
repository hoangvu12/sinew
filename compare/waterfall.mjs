const cases = [
  ["keys", {}, ["key Tab", "key Tab", "key ArrowUp", "key ArrowRight", "key ArrowDown", "key ArrowDown", "key ArrowRight", "key ArrowDown", "key ArrowLeft", "key ArrowLeft", "key ArrowLeft", "key End", "key ArrowDown", "key ArrowRight", "key ArrowUp", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowDown", "key Home", "key End", "key Control+Home", "key Tab", "key Shift+Tab", "key Control+End", "key Enter", "key ArrowUp", "key Control+Enter", "key Space"]],
  ["presses", { expanded: ["page"] }, ["press connect>arrow", "press reply>size", "press connect>arrow", "press reply>size", "key ArrowLeft", "press script", "press dns>arrow", "press page>arrow", "activate paint"]],
  ["the mouse leaves no outline", { expanded: ["page"], ring: true }, ["press connect>arrow", "press reply>size", "key ArrowUp"]],
  ["typing", { expanded: ["page", "connect"] }, ["press page", "type p", "type p", "wait 600", "type s", "wait 600", "key ArrowRight", "type tl", "wait 600", "key Space"]],
  ["from code", {}, ["press before", "open_all", "press tls>bar", "close_all", "reveal tls", "press before", "close_all", "key Tab", "reveal parse"]],
  ["a selected span", { value: "reply", expanded: ["page"] }, ["key Tab", "key Tab", "press after", "key Shift+Tab"]],
  ["what is refused", { refuses: true }, ["press script", "key ArrowRight", "press page>arrow"]],
  ["right to left", { rtl: true }, ["press page>size", "key ArrowLeft", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowLeft", "key ArrowRight", "type sc", "key Space", "wait 600", "key Space"]],
  ["a long trace", { long: true }, ["press page>size", "wheel 45", "key ArrowDown", "key PageDown", "key PageDown", "key PageUp", "key Control+End", "wheel -300", "key ArrowUp", "move 100,90", "wheel -9000", "wheel 90", "key Tab", "key Shift+Tab"]],
]

const style = `
  [data-part=before], [data-part=after] { display: block; width: 300px; height: 30px; padding: 0; border: 0; }
  [role=treegrid] { width: 300px; height: 150px; overflow-y: auto; }
  [role=row] { display: flex; height: 30px; }
  [role=row][hidden] { display: none; }
  [role=rowheader], [role=gridcell] { width: 90px; height: 30px; padding: 0 0 0 30px; }
  [data-part$=arrow] { display: block; width: 20px; height: 30px; }
`

export default { cases, style }
