import { Fragment, useState } from "react"
import { AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogTrigger, createAlertDialogController } from "@ui-sdk/react/alert-dialog"
import { Dialog, createDialogController, DialogClose, DialogContent, DialogTrigger, DialogViewport } from "@ui-sdk/react/dialog"
import { partOf, report, rounded, show, takeReports } from "./page.jsx"

const at = ([left, top, width, height]) => ({ left, top, width, height })
const said = (name) => (open, { reason, returnValue }) => report(`${name}${open ? "open" : "close"} ${reason}${returnValue ? ` ${returnValue}` : ""}`)
const asked = (name) => ({ reason }) => report(`${name}refused ${reason}`)

const { focus } = HTMLElement.prototype
const controllers = [createDialogController(), createAlertDialogController()]

function Page({ follows, modal, alert, dismissible, slow, tall, toast }) {
  if (follows) HTMLElement.prototype.focus = function () { focus.call(this) }
  const Frame = tall ? DialogViewport : Fragment
  const [Root, Trigger, Content, Close] = alert ? [AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogClose] : [Dialog, DialogTrigger, DialogContent, DialogClose]
  const [isGone, setIsGone] = useState(false)
  const save = () => new Promise((finish) => Object.assign(window.steps, { finish }))
  window.steps = { ...window.steps, gone: () => setIsGone(true) }
  return (
    <>
      <button data-part="before" onPointerDown={() => controllers[alert ? 1 : 0].open()} style={at([0, 0, 20, 20])} />
      <Root controller={controllers[alert ? 1 : 0]} modal={modal} dismissible={dismissible} persistentElements={toast && ["[data-part=toast]"]} onOpenChange={said("")} onDismissAttempt={asked("")}>
        <Trigger data-part="trigger" hidden={isGone} style={at([40, 0, 60, 20])}>Edit</Trigger>
        <Frame {...(tall && { "data-frame": "" })}>
          <Content data-part="popup">
          <button data-part="first" style={at([10, 10, 60, 24])} />
          <Dialog onOpenChange={said("inner ")} onDismissAttempt={asked("inner ")}>
            <DialogTrigger data-part="nest" style={at([80, 10, 60, 24])}>Nest</DialogTrigger>
            <DialogContent data-part="inner"><button data-part="deep" style={at([10, 10, 60, 24])} /></DialogContent>
          </Dialog>
          <Close data-part="close" value="no" style={at([10, 44, 60, 24])}>Close</Close>
          <Close data-part="save" value="yes" action={slow && save} style={at([80, tall ? 860 : 44, 60, 24])}>Save</Close>
        </Content>
        </Frame>
      </Root>
      <button data-part="after" style={at([620, 460, 20, 20])} />
      {toast && <button data-part="toast" style={at([560, 10, 60, 24])} />}
    </>
  )
}

const shown = (name) => {
  const part = document.querySelector(`[data-part=${name}]`)
  return part?.hasAttribute("data-open") ? part.getBoundingClientRect() : null
}

window.snapshot = () => {
  const [popup, inner] = [shown("popup"), shown("inner")]
  return {
    popup: popup ? rounded([popup.x, popup.y, popup.width, popup.height]) : "-",
    stack: popup ? document.querySelector("[data-part=popup]").style.getPropertyValue("--dialog-stack") : "-",
    inner: inner ? "open" : "-",
    focus: partOf(document.activeElement),
    events: takeReports(),
  }
}

show(Page)
