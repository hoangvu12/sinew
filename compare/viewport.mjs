const style = `
  button { padding: 0; border: 0; }
  [data-part=frame] { position: absolute; left: 40px; top: 60px; width: 480px; height: 320px; overflow: clip; outline: 0; }
`

const cases = [
  ["the wheel pans, and with Ctrl it zooms at the mouse", { max: 2 }, ["move bee", "wheel 30", "wheel 20,-10", "shift 30", "hold Control", "wheel -400", "wheel -20", "wheel 20 20", "wheel -90 -90"]],
  ["empty space pans when it is dragged and says when it was clicked", {}, ["move 400,300", "down", "move 404,304", "move 300,220", "up", "press 300,340", "down middle", "up middle", "move ant", "down", "move 200,300", "up", "press bee"]],
  ["the middle button and Space pan from on top of an item", {}, ["key Tab", "move bee", "down middle", "move 300,260", "up middle", "hold Space", "press bee", "down", "move 200,300", "release Space", "move 220,280", "up", "type +", "press bee"]],
  ["Space that is let go or lost pans no more", {}, ["key Tab", "hold Control", "hold Space", "release Space", "release Control", "hold Space", "release Space", "hold Space", "window inactive", "window active", "press bee"]],
  ["keys zoom around the middle", { max: 1.5 }, ["key Tab", "type +", "type =", "type -", "type _", "type 0", "type 0", "type x"]],
  ["an item that gets focus comes into view", {}, ["key Tab", "key Tab", "key Tab", "key Tab", "key Tab", "zoom 0.5", "key Shift+Tab"]],
  ["code moves, zooms, fits and asks where things are", { min: 0.5 }, ["set 40,-20,9", "set 40,-20,2", "pan -10,30", "points 100,200", "zoom 1", "factor 0.8,40,60", "factor 0.1,40,60", "fit 0,0,2000,400,20,60", "fit 0,0,100,400,20,60", "set -300,-400,1", "fit 100,50,40,30,20,60", "fill 100,50,240,40"]],
  ["an app keeps the canvas within limits", { limit: 50 }, ["move 300,300", "down", "move 400,320", "move 380,340", "move 320,340", "up"]],
]

export default { cases, style }
