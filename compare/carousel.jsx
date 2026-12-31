import "./clock.js"
import { useState } from "react"
import { Carousel, CarouselContent, CarouselIndicator, CarouselIndicatorGroup, CarouselItem, CarouselNext, CarouselPlayToggle, CarouselPrevious, CarouselViewport, createCarouselController } from "@ui-sdk/react/carousel"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = (left, top, width, height) => ({ left, top, width, height })
const controller = createCarouselController()
let isMoved = false
for (const type of ["pointermove", "keydown"]) window.addEventListener(type, () => (isMoved = true), true)

function Page({ slides = 5, view = 1, gap = 10, widths, heights, vertical, links, refuses = [], page, playing, reduces, ring, ...options }) {
  window.hasLessMotion = reduces
  window.showsRing = ring
  const [names, setNames] = useState(Array.from({ length: slides }, (_, index) => `${index + 1}`))
  const [room, setRoom] = useState(vertical ? 200 : 300)
  const [shown, setShown] = useState(true)
  window.steps = {
    page: (word) => void controller.setPage(Number(word), void (isMoved = true)),
    next: () => void controller.next(),
    play: () => void controller.play(),
    names: (word) => setNames(word.split(","), (isMoved = false)),
    room: (word) => setRoom(Number(word), (isMoved = false)),
    away: () => setShown(false),
    return: () => setShown(true),
  }
  const size = (name) => (widths ? widths[Number(name) - 1] : (room - gap * (view - 1)) / view)
  const slide = (name) => ({ flex: `0 0 ${size(name)}px`, ...(heights ? { height: heights[Number(name) - 1] } : {}) })
  const told = (word, details) => {
    report(`${word} ${details.reason} ${details.source}`)
    if (refuses.includes(details.reason)) details.cancel()
  }
  return (
    <>
      <button data-part="before" style={at(0, 0, 40, 20)} />
      <div style={{ ...at(0, 100, 640, 300), position: "absolute", overflow: "hidden" }}>
        <Carousel
          data-part="root" style={at(shown ? 100 : 700, 0, 440, 250)} orientation={vertical ? "vertical" : undefined} controller={controller} defaultPage={page} defaultPlaying={playing} interval={2000} {...options}
          onPageChange={(page, details) => told(`page ${page}`, details)}
          onPlayingChange={(playing, details) => told(playing ? "play" : "stop", details)}
          onPageChangeComplete={(page) => isMoved && report(`rest ${page}`)}
        >
          <CarouselPlayToggle data-part="toggle" style={at(0, 210, 40, 20)} />
          <CarouselViewport data-part="viewport" style={{ ...at(50, 0, vertical ? 300 : room, vertical ? room : 200) }}>
            <CarouselContent style={{ gap, width: "100%", height: "100%", alignItems: heights ? "start" : undefined }}>
              {names.map((name) => (
                <CarouselItem key={name} data-slide={name} style={slide(name)}>
                  {links ? <button data-part={`link${name}`} style={{ ...at(10, 10, 60, 30), position: "relative" }} onClick={(event) => report(`link ${name} ${!event.isTrusted || event.detail ? "mouse" : "keyboard"}`)} /> : null}
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <CarouselPrevious data-part="previous" style={at(0, 80, 40, 20)} />
          <CarouselNext data-part="next" style={at(400, 80, 40, 20)} />
          <CarouselIndicatorGroup>
            {names.map((name, index) => <CarouselIndicator key={name} data-part={`dot${index + 1}`} style={at(100 + index * 30, 210, 20, 20)} />)}
          </CarouselIndicatorGroup>
        </Carousel>
      </div>
    </>
  )
}

const hundredths = (part, name) => Math.round(Number(getComputedStyle(part).getPropertyValue(name)) * 100)

window.snapshot = () => {
  const part = (name) => document.querySelector(`[data-part=${name}]`)
  const viewport = part("viewport").getBoundingClientRect()
  const slides = [...document.querySelectorAll("[data-slide]")]
  const seen = slides.map((slide) => {
    const rect = slide.getBoundingClientRect()
    const isSeen = rect.right > viewport.left + 5 && rect.left < viewport.right - 5 && rect.bottom > viewport.top + 5 && rect.top < viewport.bottom - 5
    if (!isSeen) return ""
    const marks = `${slide.hasAttribute("data-active") ? "*" : ""}${slide.hasAttribute("inert") ? "-" : ""}`
    return `${slide.dataset.slide}${marks} ${rounded([rect.left - viewport.left, rect.top - viewport.top])} ${hundredths(slide, "--carousel-item-progress")}`
  })
  const held = document.activeElement?.closest("[data-slide]")
  const can = ["previous", "next"].filter((name) => !part(name).hasAttribute("data-disabled")).join("+")
  const dots = [...document.querySelectorAll("[role=tab]")]
  const root = part("root")
  isMoved = true
  return {
    page: `${controller.getPage()} of ${controller.getPageCount()} ${can || "-"}`,
    slides: seen.filter(Boolean).join(" / ") || "-",
    progress: hundredths(root, "--carousel-progress"),
    state: [root.hasAttribute("data-playing") && "playing", root.hasAttribute("data-paused") && "paused", part("viewport").hasAttribute("data-dragging") && "dragging"].filter(Boolean).join(" ") || "-",
    label: slides.length ? (slides.find((slide) => slide.hasAttribute("data-active"))?.getAttribute("aria-label") ?? "-") : "-",
    height: parseFloat(root.style.getPropertyValue("--carousel-page-height")) || 0,
    dots: `${dots.filter((dot) => !dot.hidden).length} ${dots.findIndex((dot) => dot.hasAttribute("data-selected")) + 1}`,
    focus: partOf(document.activeElement) === "viewport" && held ? `slide${held.dataset.slide}` : partOf(document.activeElement) + (window.showsRing && document.activeElement.matches(":focus-visible") ? " ring" : ""),
    events: takeReports(),
  }
}

show(Page)
