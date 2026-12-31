import { useState } from "react"
import { flushSync } from "react-dom"
import {
  createImageCropperController,
  ImageCropper,
  ImageCropperFlip,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
} from "./ui-sdk/packages/react/src/image-cropper"
import { partOf, report, rounded, show, takeReports } from "./page"

const controller = createImageCropperController()
const handles = ["n", "e", "s", "w", "ne", "nw", "se", "sw"]
const part = (name) => document.querySelector(`[data-part=${name}]`)
const picture = (size) => {
  const [width, height] = size.split("x")
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`)}`
}

const shown = (crop) =>
  `${crop.x},${crop.y},${crop.width},${crop.height}${crop.rotation ? ` turn${crop.rotation}` : ""}${crop.flipX ? " flipX" : ""}${crop.flipY ? " flipY" : ""}`

function cropOf(text) {
  const [box, ...words] = text.split(" ")
  const [x, y, width, height] = box.split(",").map(Number)
  const turn = words.find((word) => word.startsWith("turn"))
  return { x, y, width, height, rotation: Number(turn?.slice(4) ?? 0), flipX: words.includes("flipX"), flipY: words.includes("flipY") }
}

function Page({ crop, refuse, ...options }) {
  const [src, setSrc] = useState(crop && picture("800x600"))
  const [aspectRatio, setAspectRatio] = useState(options.aspectRatio)
  const [disabled, setDisabled] = useState(options.disabled)
  window.steps = {
    load: (size) => flushSync(() => setSrc(picture(size))),
    replace: () => flushSync(() => setSrc()),
    fail: () => flushSync(() => setSrc("data:image/png,none")),
    aspect: (ratio) => flushSync(() => setAspectRatio(Number(ratio))),
    disable: () => flushSync(() => setDisabled(true)),
    set: (text) => void controller.setCrop(cropOf(text)),
    zoom: (text) => void controller.setZoom(Number(text)),
    unturn: () => void controller.rotate(-1),
    focus: () => void controller.focus(),
  }
  return (
    <ImageCropper
      {...options}
      src={src}
      aspectRatio={aspectRatio}
      disabled={disabled}
      defaultCrop={crop && cropOf(crop)}
      controller={controller}
      onCropChange={(next, details) => {
        report(`${details.reason} ${shown(next)}`)
        if (details.reason === refuse) details.cancel()
      }}
      onCropCommit={(next, details) => report(`commit ${details.reason}`)}
    >
      <button data-part="before" />
      <ImageCropperViewport data-part="viewport">
        <ImageCropperImage data-part="image" />
        <ImageCropperSelection data-part="selection" />
        {handles.map((position) => <ImageCropperHandle key={position} position={position} data-part={position} />)}
      </ImageCropperViewport>
      <ImageCropperZoom data-part="zoom" />
      <ImageCropperRotate data-part="rotate" />
      <ImageCropperFlip data-part="flip" />
      <ImageCropperFlip data-part="flip-down" direction="vertical" />
      <button data-part="after" />
    </ImageCropper>
  )
}

function boxOf(name) {
  const element = part(name)
  if (element.hidden || (name === "image" && !element.style.position)) return "-"
  const { x, y, width, height } = element.getBoundingClientRect()
  return rounded([x, y, width, height])
}

window.snapshot = () => {
  const crop = controller.getCrop()
  const root = document.querySelector("[data-slot=image-cropper-root], [data-slot=image-cropper]")
  return {
    status: root.hasAttribute("data-loading") ? "loading" : root.hasAttribute("data-error") ? "error" : "loaded",
    crop: crop ? shown(crop) : "-",
    zoom: controller.getZoom().toFixed(3),
    image: boxOf("image"),
    selection: boxOf("selection"),
    dragging: [...document.querySelectorAll("[data-part=selection][data-dragging], [data-slot=image-cropper-handle][data-dragging]")].at(-1)?.dataset.part ?? "-",
    focus: partOf(document.activeElement),
    says: (part("selection").getAttribute("aria-valuetext") ?? "-").replace(/^0 by.*/, "-"),
    events: takeReports()
      .split("; ")
      .filter((one, at, all) => one.split(" ")[0] !== all[at + 1]?.split(" ")[0])
      .join("; "),
  }
}

show(Page)
