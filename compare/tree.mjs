const cases = [
  ["keys move, open and close", {}, ["key Tab", "key Tab", "key ArrowUp", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowDown", "key ArrowLeft", "key ArrowLeft", "key ArrowDown", "key ArrowRight", "key ArrowLeft", "key ArrowLeft", "key ArrowLeft", "key End", "key ArrowRight", "key ArrowDown", "key Control+ArrowUp", "key Alt+ArrowUp", "key Control+ArrowRight", "key Home", "key Tab", "key Shift+Tab"]],
  ["one is selected", {}, ["press docs", "key ArrowDown", "key Space", "key Space", "key Enter", "key Enter", "key Shift+ArrowDown", "hold Control", "press docs", "press docs", "release Control", "press music", "move docs", "down", "move src", "up", "activate media"]],
  ["one is selected by keys", { activation: "automatic", open: ["docs"], values: ["music"] }, ["key Tab", "key Tab", "key Home", "key ArrowDown", "key ArrowDown", "key ArrowLeft", "key ArrowRight", "key Shift+ArrowDown", "type m", "key Home"]],
  ["several", { mode: "multiple", open: ["docs"], expandOnPress: false }, ["press guide", "hold Shift", "press music", "release Shift", "key Shift+ArrowUp", "key Shift+ArrowUp", "key Space", "key Shift+Home", "key Control+Shift+End", "key Shift+Space", "key Control+a", "key Control+a", "press docs>arrow", "key ArrowDown", "key Shift+Enter", "press music", "key ArrowUp", "set notes", "key Shift+ArrowUp"]],
  ["typing", { mode: "multiple", activation: "automatic", open: ["docs"] }, ["press docs", "type m", "wait 600", "type m", "wait 600", "type a", "wait 600", "type read m", "key Space", "wait 600", "type x"]],
  ["every branch at once", {}, ["press docs>arrow", "key Tab", "key Shift+Tab", "key Alt+ArrowRight", "key ArrowRight", "key ArrowRight", "key ArrowRight", "key End", "press docs>arrow", "press docs>arrow", "hold Alt", "press docs>arrow", "press docs>arrow", "release Alt", "press guide>arrow", "press guide>arrow", "key Alt+ArrowLeft", "type *", "press docs", "type *"]],
  ["a branch opened with everything in it opens so again", {}, ["hold Alt", "press docs>arrow", "release Alt", "press more>arrow", "press guide>arrow", "press guide>arrow", "press more>arrow", "press docs>arrow", "press docs>arrow"]],
  ["the arrow opens and does nothing else", { expandOnPress: false, open: ["docs"] }, ["press docs", "press docs>arrow", "press src>arrow", "press old>arrow", "press old", "key ArrowRight", "key Enter", "key Space", "key ArrowLeft"]],
  ["checkboxes", { mode: "none", checkable: true, open: ["docs", "guide"], checks: ["setup"] }, ["press docs>box", "press docs>box", "press intro>box", "key Space", "press api>box", "press intro", "press old>box"]],
  ["checkboxes by outermost item", { mode: "none", checkable: true, checkStrategy: "trunk", open: ["docs"] }, ["press guide>box", "press notes>box"]],
  ["children load", { loads: true, activation: "automatic" }, ["press media", "press media", "press media", "failed", "key ArrowRight", "key ArrowRight", "loaded", "key ArrowLeft", "key ArrowLeft", "key ArrowRight"]],
  ["children load for someone who went on", { loads: true, activation: "automatic" }, ["press media", "key ArrowRight", "press music", "loaded", "press media", "press media>arrow"]],
  ["children load and open too", { loads: true }, ["press docs", "type m", "key Alt+ArrowRight", "loaded"]],
  ["nothing was in it", { loads: true }, ["press media", "loaded empty", "press media", "press media"]],
  ["an action takes a while", { slow: true, mode: "none" }, ["press music", "wait 400", "finish", "wait 900", "press music", "press music", "wait 1100", "press src", "finish", "press music"]],
  ["disabled items are skipped", { focusableWhenDisabled: false, open: ["docs"] }, ["press guide", "key ArrowDown", "key ArrowDown", "key ArrowDown", "key ArrowDown"]],
  ["disabled", { disabled: true, open: ["docs"], values: ["notes"] }, ["key Tab", "key Tab", "key ArrowDown", "key ArrowRight", "key ArrowLeft", "key Enter", "press src"]],
  ["refused", { refuses: true, checkable: true, open: ["docs"] }, ["press guide", "press docs>box", "key ArrowLeft"]],
  ["from code", { current: "setup" }, ["key Tab", "key Tab", "all open", "collapse more", "collapse guide", "expand guide", "all close", "current deep", "all close", "show intro", "collapse guide", "expand guide", "collapse docs"]],
  ["everything closes around the focused item", { animated: true, open: ["docs", "guide"] }, ["press intro", "all close", "wait 600"]],
  ["the focused item goes away", { parts: true, open: ["docs", "guide"] }, ["press setup", "take setup", "press intro", "take guide", "take docs"]],
  ["a long tree", { long: true, open: ["top"] }, ["key Tab", "key Tab", "key End", "key ArrowUp", "move 60,200", "wheel -900", "press 60,279", "key ArrowDown", "key ArrowDown", "key ArrowDown", "wheel 200", "key ArrowUp", "wheel 400", "key ArrowUp", "wheel 400", "key Tab", "key Shift+Tab", "wheel 400", "key Shift+Tab", "show town30"]],
  ["right to left", { rtl: true, current: "src" }, ["key Tab", "key Tab", "key ArrowLeft", "key ArrowLeft", "key ArrowRight", "key ArrowRight"]],
  ["what is said on a Mac", { loads: true, platform: "apple" }, ["press docs", "key ArrowLeft", "key ArrowRight", "key Alt+ArrowLeft", "press docs>arrow", "press media", "loaded", "key ArrowLeft"]],
]

const style = `
  button { position: absolute; inset-inline-start: 0; top: 0; width: 60px; height: 30px; padding: 0; border: 0; }
  button[data-part=after] { top: 440px; }
  [role=tree] { position: absolute; inset-inline-start: 40px; top: 100px; width: 200px; height: 300px; overflow-y: auto; scrollbar-width: none; }
  div[data-part] { display: flex; height: 24px; padding-inline-start: 40px; }
  span[data-part] { width: 20px; height: 24px; }
`

export default { cases, style }
