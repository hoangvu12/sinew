import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui-sdk/react/slider"
import { useState } from "react"
import { flushSync } from "react-dom"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const shown = (value) => [].concat(value).join("+")

function Page({ values, format, rtl, ring, ...options }) {
  window.showsRing = ring
  const [value, setValue] = useState(values.length > 1 ? values : values[0])
  const [disabled, setDisabled] = useState(options.disabled)
  window.steps = { disable: () => flushSync(() => setDisabled(true)) }
  return (
    <>
      <button data-part="before" />
      <Slider
        {...options} format={format && { style: format }} disabled={disabled} value={value}
        onValueChange={(next, details) => {
          report(`value ${shown(next)} ${details.reason} ${details.thumb}`)
          setValue(next)
        }}
        onValueCommit={(next, details) => report(`commit ${shown(next)} ${details.reason} ${details.thumb}`)}
      >
        <SliderControl data-part="control">
          <SliderTrack data-part="track">
            <SliderIndicator data-part="indicator" />
            {[].concat(value).map((_, index) => <SliderThumb key={index} index={index} aria-label={`Thumb ${index}`} data-part={`thumb${index}`} />)}
          </SliderTrack>
        </SliderControl>
        <SliderValue data-part="text" />
      </Slider>
      <button data-part="after" />
    </>
  )
}

const boxOf = (part) => {
  const { x, y, width, height } = part.getBoundingClientRect()
  return rounded([x, y, width, height])
}

window.snapshot = () => {
  const thumbs = [...document.querySelectorAll("[data-slot=slider-thumb]")]
  return {
    indicator: boxOf(document.querySelector("[data-part=indicator]")),
    thumbs: thumbs.map(boxOf).join(" "),
    dragging: partOf(thumbs.find((thumb) => thumb.hasAttribute("data-dragging"))),
    focus: partOf(document.activeElement) + (window.showsRing && document.activeElement.matches(":focus-visible") ? " ring" : ""),
    text: document.querySelector("[data-part=text]").textContent,
    events: takeReports(),
  }
}

show(Page)
