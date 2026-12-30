import { paginationRange } from "@ui-sdk/core/pagination"

const gap = { "ellipsis-start": "<", "ellipsis-end": ">" }

const table = {
  range: {
    answer: (page, pageCount, siblings, boundaries) => paginationRange({ page, pageCount, siblings, boundaries }).map((item) => gap[item] ?? item).join(" ") || "-",
    rows: [[3, 6, 1, 1], [1, 10, 1, 1], [10, 10, 1, 1], [10, 20, 2, 2]],
  },
}

export default { table }
