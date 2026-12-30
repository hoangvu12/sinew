import { resizeBox } from "./ui-sdk/packages/core/src/foundation/direct-manipulation/resize"

const limits = {
  free: {},
  small: { min: { width: 40, height: 30 }, max: { width: 200, height: 150 } },
  inside: { bounds: { left: 0, top: 0, right: 300, bottom: 200 } },
  wide: { aspect: 2, min: { width: 40, height: 30 }, max: { width: 200, height: 150 } },
  flat: { aspect: 2, max: { width: 300, height: 60 } },
  framed: { aspect: 2, bounds: { left: 0, top: 0, right: 300, bottom: 200 } },
}

export default {
  table: {
    box: {
      answer: (from, handle, by, limit) => {
        const [x, y, width, height] = from.split(",").map(Number)
        const box = resizeBox({ x, y, width, height }, handle, ...by.split(",").map(Number), limits[limit])
        return [box.x, box.y, box.width, box.height].map((side) => Math.round(side)).join(",")
      },
      rows: [
        ["100,60,120,80", "nw", "110,75", "small"], ["100,60,120,80", "se", "110,75", "small"],
        ["100,60,120,80", "nw", "-150,-75", "inside"], ["100,60,120,80", "move", "-150,75", "inside"], ["100,60,120,80", "move", "150,-75", "inside"],
        ["100,60,120,60", "se", "10,40", "wide"], ["100,60,120,60", "s", "0,-60", "wide"], ["100,60,120,60", "n", "0,-90", "wide"], ["100,60,60,30", "e", "200,0", "flat"],
        ["100,60,120,60", "se", "150,0", "framed"], ["100,120,40,20", "s", "0,100", "framed"], ["20,60,40,20", "s", "0,100", "framed"], ["100,20,60,30", "e", "150,0", "framed"], ["100,20,0,0", "se", "30,40", "framed"],
      ],
    },
  },
}
