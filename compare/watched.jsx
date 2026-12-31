import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { observe } from "@ui-sdk/react/observe"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select"
import { createSliderController, Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider"
import { createSwitchController, Switch } from "@ui-sdk/react/switch"
import { report, show, takeReports } from "./page.jsx"

const regions = ["Europe", "Asia", "America"].map((name) => ({ value: name, label: name }))
const wifi = createSwitchController()
const volume = createSliderController()

function Page({ secret }) {
  return (
    <>
      <section data-part="sound">
        <Switch data-part="wifi" aria-label="Wifi" controller={wifi} />
        <Slider defaultValue={50} controller={volume}>
          <SliderControl data-part="volume">
            <SliderTrack data-part="track"><SliderIndicator /><SliderThumb aria-label="Volume" data-part="thumb" /></SliderTrack>
          </SliderControl>
        </Slider>
      </section>
      <Select items={regions} defaultValue="Europe">
        <SelectTrigger aria-label="Region" data-part="region"><SelectValue /></SelectTrigger>
        <SelectContent data-part="list">
          {regions.map(({ value }) => <SelectItem key={value} value={value} data-part={value}>{value}</SelectItem>)}
        </SelectContent>
      </Select>
      <RadioGroup aria-label="Plan" defaultValue="Free" data-part="plan" onValueChange={(plan) => plan === "Large" && volume.setValue(10)}>
        {["Free", "Team", "Large"].map((plan) => <Radio key={plan} value={plan} data-part={plan}>{plan}</Radio>)}
      </RadioGroup>
      <Input aria-label="Name" defaultValue="Ana" data-part="name" data-agent-secret={secret ? "" : undefined} />
      <Button data-part="reset" onClick={() => wifi.setChecked(false)}>Reset</Button>
    </>
  )
}

const word = (value) => [].concat(value ?? "").join(", ")

window.snapshot = () => ({ changes: takeReports() })

show(Page)

const start = window.start
window.start = (settings) => {
  observe(({ label, key, previous, value, reason, source }) => report(`${label} ${key} ${word(previous)}>${word(value)} ${reason} ${source}`), {
    live: settings.live,
    within: settings.within && (() => document.querySelector(`[data-part=${settings.within}]`)),
  })
  start(settings)
}
