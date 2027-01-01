# Build a window from Sinew's components

## 1. Find the components

`popups` in the last column means `examples/popups/popups.blood` in a clone of Sinew. Read the one example of each component you pick before you write it: it is a correct use with its drawing. All examples share their colors, buttons and fields in `examples/look/look.blood`, so copying from one means taking what it uses from there.

To see and try a component, run the gallery in the clone: `cd examples && blood build gallery.main -o build/gallery`, then `build/gallery --page Select`.

| The person needs to | Use | Example |
|---|---|---|
| Run an action | Plain part with `v.on_click`; `Button` when it takes a while | starter; popups |
| Turn a setting on or off | `Switch` | ground |
| Keep a button pressed, or a group of them | `Toggle`, `ToggleGroup` | ground |
| Choose independent options | `Checkbox`, `CheckboxGroup` with a "select all" | ground |
| Choose one of a few, all visible, also as one compact bar | `RadioGroup` | focus |
| See why a result was found | `match_ranges`, to mark the letters they typed | values |
| Choose from a popup list | `Select`, also for several and with a search | dropdown, lists |
| Choose from a list that stays visible | `ListboxRoot` | lists |
| Search a list and choose one or several | `Combobox` | search |
| Type free text with suggestions | `Autocomplete` | search |
| Search and run commands | `Command` in a `dialog` | search |
| Mention with @, / or # while typing | `TriggerMenu`, over several lines `TriggerMenu.with_textarea` | search |
| Mix text with tokens | `TokenInput` | values |
| Enter one line of text | `Input` with `Field` | starter, values |
| Enter several lines of text | `Textarea` with `Field` | values |
| Write and send messages | `TriggerMenu.with_textarea` with `submit_shortcut` and `InputHistory` | search |
| Go back to earlier texts with ArrowUp | `InputHistory` | values, search |
| Enter a number | `NumberInput` (money: a step of 0.01) | values |
| Enter a password or a one-time code | `PasswordInput`, `OtpInput` | values |
| Enter a date or a time | `DateInput` | values |
| Pick a date or a range from a calendar | `DatePicker` in a popup, `Calendar` on the page | dates |
| Pick a number by dragging | `Slider` | moving |
| Pick a score | `Rating` | focus |
| Pick from a wheel | `ScrollPicker` | lists/below.blood |
| Pick a color | `ColorPicker` | pictures/colors.blood |
| Choose, drop or paste files | `FileInput` | pictures |
| Crop an image | `ImageCropper` | pictures/crop.blood |
| Label a control and show what is wrong | `Field` | starter, ground |
| Answer before something is lost | `alert_dialog` | starter, popups |
| Do one task over the page | `dialog`, or `Drawer` from an edge | popups, sheets |
| See or edit something beside its button | `popover` | popups |
| Keep a panel in a corner of the page, or a dialog inside a preview | `popover` or `dialog` with `inline` | popups |
| Read a hint, or preview a link | `tooltip`, `hover_card` | popups |
| Choose an action from a button or a right click | `Menu` | menus |
| Use a menu bar, or a site menu with panels | `Menubar`, `NavigationMenu` | menus |
| Hear what happened, with Undo | `Toasts` | starter, sheets |
| Undo and redo their edits | `UndoStack` | ground |
| Group tools under one Tab stop | `Toolbar` | focus |
| Use key combinations | `Shortcuts` | focus |
| Switch between panels | `Tabs` | focus |
| Go through steps, or pages of results | `Stepper`, `Pagination` | focus |
| Show and hide sections | `Accordion`, `Collapsible` | focus |
| Browse folders | `Tree` | lists |
| Read or edit a table | Rows you draw in `v.scroll`; `CellRangeSelection` for cells like a sheet | starter; focus |
| Scroll through thousands of rows | `Virtualizer` | lists/below.blood |
| Edit a text in its place | `InlineEdit`, for several lines `InlineEdit.with_textarea` | lists/below.blood |
| Follow events in order, or timings | `Timeline`, `Waterfall` | lists/below.blood |
| Reorder a list, a board or an outline by dragging | `Reorder`, `Transfer`, `TreeReorder` | drag |
| Pan, zoom and connect things on a canvas | `Viewport`, `Connect`, `Lasso` | drag, focus |
| Move, resize or plan things in time | `Move`, `Resize`, `Spans` | moving |
| Swipe a row for its actions | `SwipeActions` | moving |
| Page through slides | `Carousel` | sheets |
| Resize panes | `Resizable` | moving |
| Scroll with a bar you draw | `ScrollArea` | scrolling |
| See progress or a measurement | `Progress`, `Meter` | ground |
| See a person's picture or initials | `Avatar` | ground |

Not in Sinew: several windows, a divider (draw a `v.rect`). When nothing fits, build that one piece with [create-component.md](create-component.md).

## 2. Put it together

The starter's shape holds for every window:

- `start() -> State` makes the parts with their `new`. A struct's default can't call `new`.
- `draw(s, mut v)` is `sinew.layers`: the page, then the popups. A popup opened from inside another comes after it.
- `on(mut s, move msg, mut cmds)` has one arm per `Msg`: hand the event to its control's `on`, then react to the `Change` it returns.
- `main` provides `ui.WindowHost` and `sinew.Places.Live`, and calls `sinew.run`. Every function that draws or handles a Sinew part says `needs { sinew.Places }`.

The parts of a control and their order: `trigger` goes on a part of the page, `content` draws the popup among the layers, `item` draws each row directly in it.

**A table whose rows open.** Draw each row in `v.scroll` as two parts side by side: the cells, in one part with `v.on_click(.Open { id })` and a name that says the whole row, and its buttons. Never a button inside the pressable part. For one Tab stop and arrow keys, make both `RovingFocus.item`s of one group with `Orientation.Spatial`.

**One popup for a whole table.** A dialog that edits a row is one `Popup` in the state, plus which row it is for and a draft of its fields. Open it with `popup.open(...)` from the row's message, fill the draft there, and write the draft back only when the person saves. Don't make a popup per row.

**A popup inside the page.** Set `popup.inline = true` in `start()`, and call `backdrop` and `content` where it belongs, inside a `v.stack`: your layout places it. With `popup.modal = .TrapFocus` the page around it stays usable.

## 3. Changes

`on` returns what changed, why (`reason`) and with what (`source`). To refuse or alter a change, take `on` apart: `propose` says what would happen, you edit the change, `apply` does it.

- A dialog's answer is `change.value`, the text given to its `close` part.
- Settings that people change while the app runs, like a disabled list, are public fields of the control. Read them with `blood map --sig`.
- A control that shows your data (the items of a `Select`, the rows of a `Listbox`) takes it as an argument each time. Pass the same items to its drawing and to its `on`.

## 4. Forms

- `Field.new("Title")` holds a field's name and its problem. `field.control(mut v)` after drawing a control gives it both.
- `field.check(text)` notes what is wrong, empty when nothing is. `field.submit()` shows it and says whether to go on. `field.error()` is what to draw now, so a problem isn't shown while the person still types for the first time.
- Enter in an `Input` needs `v.on_key(.Enter, ui.Mods {}, .Add)` after `text_field`.
- Check every field on its own, so that one problem doesn't hide another.
- After a refused submit, focus the first field that is wrong: `input.focus(mut cmds)`, or `cmds.focus(<id>)` for a part without `focus`, like a `Select`'s trigger. Ids inside a dialog start at `sinew.popup_content_id(s.dialog)`. After an accepted one, focus where the person goes on.
- Work that takes a while: `Button.on` returns `.Some` when it really has to start, then `start` and `finish` around it. `popups` does it, with the dialog that waits.

## 5. Drawing

- Put colors, sizes and the parts you draw often (button, field, popup surface) in one file, as the starter's `look.blood` does. `v.style(...)` borrows `v`: put it in a `let` before the call that draws.
- **Popups.** Set `popup.exit` in `start()`, and drive opacity and scale from `popup.progress`. `popup.origin` is the point it grows from. Lists take `anchor_width()` as width and `max_height` for a limit.
- **States to draw** for every control: at rest, under the mouse and pressed (`hover_bg` and `pressed_bg` in `ui.Style`), focused, chosen, disabled, wrong. A disabled part also needs `v.describe(ui.DISABLED, "")`, or its component's `disabled`.
- **Removed rows.** `sinew.recover_focus` after drawing a row says where focus goes when that row is removed, as in the starter's list.
- **Empty states.** Say what is missing and how to add the first one.
- **Long text wraps**; Blood never cuts it with "…". Give the text that can be long `.Fill` as width, everything else in its row `.Hug`, and the row itself `.Hug` as height, so the row grows.
- **Less movement.** What Sinew moves follows the person's wish. For a spring of your own, `v.spring(key, target, sinew.calm(token))` does.
- **The title bar of a Mac** lies on your page, with the window's buttons in its left corner. Add `sinew.Places.title_bar_height()` to the space above what you draw there, as the starter does. It is zero on Windows and Linux.
- **Keys in words** come from `sinew.format_shortcut("mod+k")`: "Ctrl+K", and "⌘K" on a Mac.
- **A light page** calls `sinew.Places.set_light(true)` while it draws. Until then the title bar, the focus outline, and words without a color of their own are made for a dark page.
- **Fields**: leave `color` out of a field's style, and Blood draws the typed text and the paler hint itself.

### Components of your own look

To use one styled control in several places or windows, write it once, in a file per component, for any `Msg`. [starter/dropdown.blood](../starter/dropdown.blood) is the pattern: `dropdown` draws the button on the page, `dropdown_list` the popup among the layers. The state stays with the window, which holds the `sinew.Select` and calls its `on`.

```blood
fn dropdown_list<Msg: std.Storable>(mut v: ui.View<Msg>, select: sinew.Select, items: [sinew.Item], wrap: fn(move sinew.Select.Event) -> Msg) needs { sinew.Places }
```

- **`wrap` is a stored function**, `fn(move …) -> Msg`. Inside, hand it on as `{ move event => wrap(event) }`, as often as you need. Written `(move …) -> Msg`, it can't go to `content` and to `item` inside it.
- The window calls it as usual: `dropdown_list(mut v, s.shelf, shelves()) { move event => .Shelf(event) }`.
- **That block can't use a local of the caller.** When several controls share one `Msg` case, let the component take the key too: `at: u64, wrap: fn(u64, move sinew.Select.Event) -> Msg`, handed on as `{ move event => wrap(at, event) }`. The window writes `dropdown_list(mut v, s.all[at], items, at) { at, move event => .Picked { at, event } }`.
- For several apps, put these files in a package of their own and make the functions `pub`.

## 6. What the system knows

These need `sinew.system` (see SKILL.md, Set up). It answers on Windows, Linux and Mac with the same code in your app:

- Light or dark, less motion, whether there is a mouse: `provide { sinew.system.Api, sinew.system.Live }` inside `sinew.Places.Live`. `ground` does it, with `ColorScheme` and settings kept by `Preference`.
- The person's language for dates and numbers: `sinew.system.locale()`, a `Locale` that calendars, date and number fields take. `dates` does it.
- The file window, pasted and dropped files: `sinew.system.LiveFiles` and Blood's `ui.desktop`. `pictures` does it. Not everyone can drag, so always draw a button that opens the file window too.

Without the package a `Locale` is American English and the app picks its own colors. For another order of the date, set the fields of `sinew.Locale` yourself, like `numeric_date: "dd/MM/yyyy"`.

`Calendar` and `DatePicker` need today's date from you. Read the clock once in `main` and hand it to `start`, as `values` does; then a test can pass a fixed day.

## 7. Pictures your app makes

`sinew.Places.show_picture(name, picture)` hands one over after a message, `v.image(key, size, sinew.Places.picture(name))` draws it. Remember what you painted so it isn't made again on every message. `pictures` does it.

## 8. Right to left

Give `sinew.layers` the direction `.RightToLeft`, and the same `direction` in the `ui.Style` of the page and of every popup's surface. Arrow keys, sliders and popup sides follow. `locale.is_right_to_left` says when; `dates` does it. Blood 0.0.30 still draws Arabic and Hebrew words backwards on Windows, and on Linux such text that wraps has its lines from bottom to top: tell the user before they plan on it. On Linux, give a line of Arabic a box twice as high as its letters, or their feet are cut off.
