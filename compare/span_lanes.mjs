import { stackSpans } from "./ui-sdk/packages/core/src/foundation/direct-manipulation/spans"

export default {
  table: {
    lanes: {
      answer: (given) => {
        const spans = given.split(",").map((words, index) => {
          const [track, start, end] = words.split(" ")
          return { id: String(index), track, start: Number(start), end: Number(end) }
        })
        const lanes = stackSpans(spans)
        return spans.map(({ id }) => `${lanes.get(id).lane}/${lanes.get(id).lanes}`).join(",")
      },
      rows: [
        ["mon 4 8,mon 2 6,mon 7 9,tue 5 7,mon 9 12"],
        ["mon 2 4,mon 2 9,mon 5 7,mon 6 8,mon 9 10"],
        ["tue 3 5,mon 1 9,tue 4 6,mon 2 3"],
      ],
    },
  },
}
