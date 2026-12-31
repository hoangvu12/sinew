import "./clock.js"
import { Carousel, CarouselContent, CarouselIndicator, CarouselIndicatorGroup, CarouselItem, CarouselNext, CarouselViewport, createCarouselController } from "@ui-sdk/react/carousel"
import { Drawer, DrawerContent, DrawerTrigger } from "@ui-sdk/react/drawer"
import { observe } from "@ui-sdk/react/observe"
import { createSwitchController, Switch } from "@ui-sdk/react/switch"
import { createToaster, Toast, ToastAction, ToastRegion, ToastTitle } from "@ui-sdk/react/toast"
import { report, show, takeReports } from "./page.jsx"

const at = (left, top, width, height) => ({ left, top, width, height })
const slides = ["1", "2", "3"]
const photos = createCarouselController()
const wifi = createSwitchController()
const toaster = createToaster({})
const told = { page: "page", open: "drawer", checked: "wifi" }

window.steps = {
  page: (word) => void photos.setPage(Number(word)),
  tell: () => toaster({ title: "Wifi is on", action: { label: "Undo", onAction: () => wifi.setChecked(false) } }),
}

function Page() {
  return (
    <>
      <Carousel controller={photos} defaultPlaying interval={2000} style={at(0, 0, 300, 130)}>
        <CarouselViewport data-part="viewport" style={at(0, 0, 300, 100)}>
          <CarouselContent style={{ height: "100%" }}>
            {slides.map((slide) => <CarouselItem key={slide} style={{ flex: "0 0 300px" }} />)}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext data-part="next" style={at(0, 110, 40, 20)} />
        <CarouselIndicatorGroup>
          {slides.map((slide, index) => <CarouselIndicator key={slide} data-part={`dot${slide}`} style={at(60 + index * 30, 110, 20, 20)} />)}
        </CarouselIndicatorGroup>
      </Carousel>
      <Drawer>
        <DrawerTrigger data-part="trigger" style={at(0, 150, 60, 24)} />
        <DrawerContent data-part="popup" style={{ width: 300, height: 200 }} />
      </Drawer>
      <Switch controller={wifi} defaultChecked data-part="wifi" style={at(100, 150, 60, 24)} />
      <ToastRegion toaster={toaster}>
        {() => <Toast data-part="toast"><ToastTitle /><ToastAction data-part="undo" style={at(160, 10, 60, 20)} /></Toast>}
      </ToastRegion>
    </>
  )
}

window.snapshot = () => ({ changes: takeReports() })

show(Page)

const start = window.start
window.start = (settings) => {
  observe(({ key, previous, value, reason, source }) => told[key] && report(`${told[key]} ${previous}>${value} ${reason} ${source}`))
  start(settings)
}
