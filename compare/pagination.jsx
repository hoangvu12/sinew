import { Pagination, PaginationEllipsis, PaginationFirst, PaginationItem, PaginationLast, PaginationLink, PaginationList, PaginationNext, PaginationPrevious } from "@ui-sdk/react/pagination"
import { partOf, report, show, takeReports } from "./page.jsx"

function Page(options) {
  return (
    <Pagination {...options} onPageChange={(page, { reason, source }) => report(`${page} ${reason} ${source}`)}>
      {({ items }) => (
        <PaginationList data-part="list">
          <PaginationFirst data-part="first" />
          <PaginationPrevious data-part="previous" />
          {items.map((item) => (
            <PaginationItem key={item}>
              {typeof item === "number" ? <PaginationLink page={item} data-part={`page:${item}`} /> : <PaginationEllipsis />}
            </PaginationItem>
          ))}
          <PaginationNext data-part="next" />
          <PaginationLast data-part="last" />
        </PaginationList>
      )}
    </Pagination>
  )
}

window.snapshot = () => ({
  focus: partOf(document.activeElement),
  current: partOf(document.querySelector("[aria-current]")),
  off: [...document.querySelectorAll("button[data-disabled]")].map(partOf).join(" ") || "-",
  events: takeReports(),
})

show(Page)
