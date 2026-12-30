import { useLayoutEffect } from "react"
import { Rating, RatingItem } from "@ui-sdk/react/rating"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

function Page(options) {
  useLayoutEffect(() => {
    for (const radio of document.querySelectorAll("[role=radio]")) radio.dataset.part = `star:${parseFloat(radio.getAttribute("aria-label"))}`
  }, [])
  return (
    <>
      <button data-part="before" />
      <Rating {...options} onValueChange={(value, { reason, source }) => report(`${value ?? 0} ${reason} ${source}`)}>
        <RatingItem data-star />
      </Rating>
      <button data-part="after" />
    </>
  )
}

window.snapshot = () => {
  const fills = [...document.querySelectorAll("[data-star]")].map((star) => star.style.getPropertyValue("--rating-fill") * 100)
  return { focus: partOf(document.activeElement), fills: rounded(fills), events: takeReports() }
}

show(Page)
