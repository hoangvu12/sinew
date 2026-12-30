const cards = ["a:40:40", "b:300:60", "c:160:180", "d:420:200", "e:60:320", "f:330:340", "g:480:240"]

const cases = [
  ["arrows go to the nearest card on screen", { cards, rtl: true }, ["key Tab", "key Tab", "key ArrowLeft", "key ArrowDown", "key Home", "key End", "key ArrowRight", "key ArrowDown", "key ArrowLeft", "key ArrowLeft", "key Control+ArrowRight"]],
  ["focus finds another card when its own goes away", { cards }, ["press d", "press 600,20", "press d", "remove c", "remove d", "press b:inside", "remove b", "press before", "remove a", "press g", "remove g"]],
]

const style = `
  [data-part] { position: absolute; padding: 0; border: 0; width: 80px; height: 40px; }
  [data-part=before], [data-part$=inside] { width: 20px; height: 20px; top: 0; inset-inline-start: 0; }
  [data-part$=inside] { inset-inline-start: 50px; }
`

export default { cases, style }
