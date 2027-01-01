# Traps

Find the symptom, take the cure.

## It doesn't compile

| What happens | Cure |
|---|---|
| A default of a struct field is refused | It must be a fixed value. Make parts (`sinew.Input.new(...)`) in `start()` |
| `v` is borrowed twice | A call that takes `mut v` can't have `v.style(...)` or another call on `v` among its arguments. Put that in a `let` before |
| `aliased_call_arguments` in a helper that hands its `wrap` to `content` and again to `item` or `bar` inside it | Take it as a stored function, `wrap: fn(move sinew.Select.Event) -> Msg`, and hand it on as `{ move event => wrap(event) }`, as the starter's `dropdown.blood` does |
| `unsupported closure` where you call such a helper | Its block can't use a local of the caller, like the `at` of a loop. Hand the key over as an argument: "Components of your own look" in [build-window.md](build-window.md) |
| `view_escapes` on every arm of `match move msg` | One arm has a pattern inside its pattern, like `.Dates { which: .Stay, event }`. Name the field (`.Dates { which, event }`) and choose inside the arm |
| `call_aliases` when a popup's `content` is drawn from a struct that holds it | Hand the control to the helper as its own argument, as the starter's `dropdown_list(mut v, s.shelf, …)` does |
| `if … { color(…) } else { .None }` has no type | `let lit: Option<ui.Color> = if …` |
| `sinew.Places` is missing | Every function between `main` and the part says `needs { sinew.Places }` |
| `run` refuses `draw` or `on` | Give them as closures: `{ s, mut v => draw(s, mut v) }` |
| State can't hold a function | Keep data in the state, and pass the function to `on` or the drawing |
| `sinew` "needs ui.WindowHost … not granted" | `allow_ffi: true` on `sinew`, and the grant in SKILL.md |

## It behaves oddly

| What happens | Cause and cure |
|---|---|
| A popup is cut off, lies under the page or never shows | It must be a direct child of `sinew.layers`, after the page, unless it is `inline`. One opened from inside another comes after that one |
| Arrow keys skip rows of a popup, or it scrolls to the wrong place | `item` must lie directly in the body of `content`, and both get the same items as `on` |
| A popup vanishes at once instead of fading | Set `popup.exit`, and draw with `popup.progress` |
| An event does nothing | Its `Msg` case never reaches the control's `on`, or two controls share a name in `new(...)`. Names are unique in a window |
| A shortcut is dead while a dialog is open | A dialog pauses the page. Call `listen` inside the dialog as well |
| A button of a table, toolbar or radio group moves the wrong one | Two groups share a name. Put the row's id in it |
| Tab doesn't reach something in a test | It is still fading in. Wait 500 ms first |
| Focus is lost after a row is removed | `sinew.recover_focus(v, [...])` after drawing the row, with the parts to go to |
| A message box shows two outlines: its own, and one around the text | `outline: false` in the `TextareaSpec`, and on the box a style with `focus_for` set to the text area's part |
| A grid cell reacts to Enter and not to the mouse | The mouse comes as `GridFocus.Event.Pressed`, not as `v.on_click`. See [create-component.md](create-component.md) |
| Dialog: Enter destroys something | An alert dialog starts on its first `close` part. Draw the safe answer first |
| A press outside should not close it | `dismissible: false`. `change.refused` tells you that the person tried |
| Tabs or steps show nothing after one was removed | `Tabs.check`, `Stepper.check` after changing the list |
| A picture made while running isn't drawn | Blood needs it handed over first: `Places.show_picture` |
| A console window opens behind the app on Windows | The `ffi` block of the starter's `package.blood` |

## It isn't possible yet

In Blood 0.0.30, with or without Sinew: selecting or copying text in a read-only field of one line (a read-only `Textarea` can), a second window, a smallest size for the window of `sinew.run`, Arabic and Hebrew words drawn the right way on Windows, Arabic and Hebrew text of several lines on Linux. In Sinew: tokens in a field of several lines (`TokenInput` has one line), Tab reaching rows that `v.list` doesn't draw (use `v.scroll` or `Virtualizer`), and the texts Sinew says itself, like "3 results", in another language. Those have a switch, such as `tells_results`, and `Places.announce` for your own.

The full list is "Not solved yet" in Sinew's `docs/design.md`. Tell the user before you build around one of these.
