import { useState } from "react"
import { flushSync } from "react-dom"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  createColorPickerController,
} from "./ui-sdk/packages/react/src/color-picker"
import { partOf, report, rounded, show, takeReports } from "./page"

const controller = createColorPickerController()
const part = (name) => document.querySelector(`[data-part=${name}]`)
const swatches = { red: "#ff0000", sky: "oklch(0.7 0.25 237)", clear: "#00000000", odd: "nocolor" }

function Page({ value, refuse, x, y, channel, canvas, rtl, ...options }) {
  const [space, setSpace] = useState(options.space)
  const [disabled, setDisabled] = useState(options.disabled)
  window.steps = {
    set: (text) => void controller.setValue(text),
    space: (name) => flushSync(() => setSpace(name)),
    disable: () => flushSync(() => setDisabled(true)),
    reset: () => part("form").reset(),
    focus: () => void controller.focus(),
  }
  return (
    <form data-part="form" dir={rtl ? "rtl" : "ltr"} onSubmit={(event) => event.preventDefault()}>
      <ColorPicker
        {...options}
        space={space}
        disabled={disabled}
        defaultValue={value}
        controller={controller}
        data-part="picker"
        onValueChange={(next, details) => {
          report(`${details.reason} ${next}`)
          if (details.reason === refuse) details.cancel()
        }}
        onValueCommit={(next, details) => report(`commit ${next} ${details.reason}`)}
      >
        <button type="button" data-part="before" />
        <ColorPickerArea data-part="surface" x={x} y={y}>
          {canvas && <ColorPickerAreaCanvas data-part="canvas" />}
          <ColorPickerAreaThumb data-part="area" />
        </ColorPickerArea>
        <ColorPickerSlider data-part="track" channel={channel}><ColorPickerSliderThumb data-part="slider" /></ColorPickerSlider>
        <ColorPickerSlider data-part="column" channel="alpha" orientation="vertical"><ColorPickerSliderThumb data-part="alpha" /></ColorPickerSlider>
        <ColorPickerInput data-part="text" />
        <ColorPickerChannelInput data-part="number" channel={channel} />
        <ColorPickerSwatch data-part="sample" />
        <ColorPickerSwatches data-part="swatches">
          {Object.entries(swatches).map(([name, color]) => <ColorPickerSwatchItem key={name} value={color} data-part={name} />)}
        </ColorPickerSwatches>
        <button type="button" data-part="after" />
      </ColorPicker>
    </form>
  )
}

const middleOf = (name) => {
  const { x, y, width, height } = part(name).getBoundingClientRect()
  return rounded([x + width / 2, y + height / 2])
}
const says = (name) => `${part(name).getAttribute("aria-label")}: ${part(name).getAttribute("aria-valuetext")}`

function painted() {
  const canvas = part("canvas")
  if (!canvas) return "-"
  const { width, height } = canvas
  const { data } = canvas.getContext("2d").getImageData(0, 0, width, height, { colorSpace: "srgb" })
  const opaque = data.reduce((sum, value, at) => (at % 4 === 3 ? sum + value : sum), 0)
  return `${width}x${height} ${data.slice((60 * width + 20) * 4, (60 * width + 20) * 4 + 3).join(",")} ${opaque}`
}

window.snapshot = () => ({
  value: controller.getValue(),
  area: `${middleOf("area")} ${says("area")}`,
  slider: `${middleOf("slider")} ${says("slider")}`,
  alpha: `${middleOf("alpha")} ${says("alpha")}`,
  fields: `${part("text").value} ${part("number").value}`,
  sample: `${part("sample").getAttribute("aria-label")}${part("picker").hasAttribute("data-out-of-gamut") ? ", outside" : ""}`,
  selected: Object.keys(swatches).filter((name) => part(name).hasAttribute("data-selected")).join(",") || "-",
  painted: painted(),
  focus: partOf(document.activeElement),
  events: takeReports()
    .split("; ")
    .filter((one, at, all) => one.split(" ")[0] !== all[at + 1]?.split(" ")[0])
    .join("; "),
})

show(Page)
