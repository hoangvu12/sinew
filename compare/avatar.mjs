const cases = [
  ["an image loads, and stays while the next one loads", {}, ["source a.png", "loads", "source b.png", "loads", "remove"]],
  ["the next image can't be loaded", {}, ["source a.png", "loads", "source b.png", "fails", "source c.png"]],
  ["the fallback waits", { delay: 400 }, ["source a.png", "wait 700"]],
]

export default { cases, style: "" }
