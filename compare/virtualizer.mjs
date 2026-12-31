const cases = [
  ["a list", { animated: true }, ["move 60,200", "wheel 100 100 100", "wait 600", "wheel -200", "wait 600", "wheel -900", "wait 900", "wheel 9000", "wait 900"]],
  ["scrolling to a row", {}, ["show 50 center", "show 51", "show 60", "show 40", "show 99 start", "show 0 end", "show 20 end", "show 14"]],
  ["rows change", {}, ["move 60,200", "wheel 1000", "grow 24", "take 21", "add 5", "wheel -2000", "before 3"]],
  ["more rows load", { count: 40 }, ["move 60,200", "wheel 700", "wheel 300", "wheel 200", "wheel 50", "add 40", "wheel 100", "show 60 end"]],
  ["a page that doesn't fill the list", { count: 4 }, ["wait 50", "add 3", "add 30", "take 0", "move 60,200", "wheel 9000"]],
  ["a log follows its end", { log: true }, ["add 2", "move 60,200", "wheel 20", "grow 101", "wheel -20", "wheel -100", "add 1", "wheel 60", "wheel 100", "add 1", "wheel 55", "wheel 400", "add 1"]],
  ["a log that someone reads", { log: true }, ["move 60,200", "wheel -300", "before 4", "bottom", "wheel -300", "grow 60", "add 1", "take 80", "bottom", "add 1", "let_go", "add 1", "take 98", "bottom", "show 40 start", "wheel -9000", "before 2"]],
  ["a log on its way to its end", { log: true, animated: true, moves: true }, ["move 60,200", "wheel -300", "wait 600", "add 1", "bottom smooth", "wait 100", "wait 900", "add 1", "wait 50"]],
  ["keys scroll a log", { log: true, animated: true }, ["press 60,120", "key ArrowUp", "wait 400", "key PageUp", "wait 600", "key End", "wait 1500", "key ArrowUp", "wait 400", "key Home", "wait 2500", "key PageDown", "wait 600", "key ArrowDown", "wait 400"]],
]

const style = `
  [data-part=list] { position: absolute; left: 40px; top: 100px; width: 200px; height: 300px; overflow-y: auto; scrollbar-width: none; }
  button { display: block; width: 200px; padding: 0; border: 0; }
`

export default { cases, style }
