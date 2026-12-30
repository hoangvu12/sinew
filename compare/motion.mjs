import { projectDistance } from "./ui-sdk/packages/core/src/foundation/motion/projection"
import { rubberBand } from "./ui-sdk/packages/core/src/foundation/motion/rubber-band"
import { sectorOf } from "./ui-sdk/packages/core/src/foundation/motion/sector"
import { createVelocityTracker } from "./ui-sdk/packages/core/src/foundation/motion/velocity"

const shown = (value) => value.toFixed(2).replace("-0.00", "0.00")

export default {
  table: {
    flick: {
      answer: (moves, releasedAt) => {
        const tracker = createVelocityTracker()
        for (const move of moves.split(" ")) tracker.add(...move.split(":").map(Number))
        return shown(tracker.velocity(Number(releasedAt)))
      },
      rows: [
        ["0:0 8:4 8:90 16:12", "20"], ["0:0 8:1 16:4 24:9 32:16 40:25", "40"], ["0:0 10:0 90:40 100:50 110:60", "110"],
        ["0:0 8:4 16:12", "57"], ["0:0 1:-50 2:-100", "2"], ["0:5", "0"],
      ],
    },
    throw: { answer: (speed, rate) => shown(projectDistance(Number(speed), Number(rate))), rows: [["-2", "0.998"]] },
    stretch: { answer: (past, size) => shown(rubberBand(Number(past), Number(size))), rows: [["400", "200"], ["-20", "100"]] },
    wedge: {
      answer: (dx, dy, count, start) => String(sectorOf(Number(dx), Number(dy), Number(count), { start: Number(start) })).replace("-1", "-"),
      rows: [["12", "12", "4", "0"], ["-2", "-30", "6", "0"], ["30", "0", "4", "0.25"]],
    },
  },
}
