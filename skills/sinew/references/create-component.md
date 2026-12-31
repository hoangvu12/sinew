# Build a component Sinew lacks

A component is a struct that holds behaviors Sinew already has, and adds what happens between them. The template is [starter/palette.blood](../starter/palette.blood): a grid of colors with one Tab stop, 60 lines, on `GridFocus`. Copy its shape.

## 1. Decide before you write

- **What it is to a screen reader**: a choice, a set of switches, a value with a range, buttons. That decides what you describe in step 3.
- **Keys.** Follow the [WAI-ARIA pattern](https://www.w3.org/WAI/ARIA/apg/patterns/) that fits: a choice in rows and columns is a grid, a stepper is buttons.
- **Focus.** One Tab stop or several? Where does focus land on the first Tab: usually on what is chosen now.
- **Focus and choice.** Do arrows choose at once (one of a few), or only move, with Enter and Space to choose (several, or when a choice has effects)?
- **Limits.** What happens at the most that may be chosen? Say it in words on the screen; a press that does nothing looks broken.
- **What can't be used.** Do arrows skip it, or stop on it so a person can hear that it is taken? `GridFocus` skips.
- **Parts that go away.** Where does focus go when the focused one does?

## 2. Pick the behaviors

| Your component needs | Use |
|---|---|
| Arrow keys through cells by row and column | `GridFocus` |
| Arrow keys through a row, a column, or things placed anywhere | `RovingFocus`, with `Orientation.Spatial` for the last |
| A highlight that moves while focus stays in a field | `Listbox`, with `matching` or `ranked` to filter |
| One or several chosen items, ranges with Shift | `Selection` |
| Jumping to an item by typing | `Typeahead` |
| A block of cells, copy and paste | `CellRangeSelection`, `cells_to_text`, `text_to_cells` |
| Anything that opens | `Popup` from `popover`, `dialog` or `tooltip` |
| A drag of its own | `Drag`, with `Preview` for what it would do |
| A press that waits, or repeats while held | `Hold`, `Repeat` |
| A frame to select several things | `Lasso` |
| A value from a range | `value_at`, `step_from_key`, `fraction_of`, or `Slider` whole |
| Parts that open and close in place | `Panel`, `Presence` |
| Focus after the focused part is gone | `recover_focus` |
| Something said that focus doesn't move to | `Places.announce` |

`blood map --sig 'sinew.GridFocus*'` has the signatures. When a finished component does most of it, hold that one instead: a `Select` in your struct, its event as a case of yours.

## 3. Write it

As `Palette` does:

1. **`X.Event`** has one case per thing that can happen: the behavior's own event, and what your parts add, like `Activated { cell }`.
2. **`X.Change`** says what would be different, `.None` where nothing is.
3. **`propose` / `apply` / `on`.** `propose` looks and changes nothing, `apply` changes and moves focus, `on` does both. So an app can refuse, and a test can ask.

   When several can be chosen, hold a `Vec` where `Palette` holds one value, and let `propose` toggle: a chosen item goes, another comes. At the limit it changes nothing and says so in the `Change`, so the app can tell the person.
4. **One function per part**, like `Palette.cell(mut v, cell, wrap)`, called after the app drew the part. It attaches the behavior and describes the part. Colors and sizes stay with the app.

For each part a person can press:

- `v.on_click(wrap(...))` is what Enter, Space, a screen reader and an agent use. **On a `GridFocus` cell the mouse never reaches it**: a press comes as `GridFocus.Event.Pressed` and nothing follows. Treat both as the same act, as `Palette.propose` does. On a `RovingFocus` item the mouse clicks as usual.
- `v.describe_label("Row B, seat 4, 12 €")`: everything a person sees in its place, color and price.
- `v.describe(ui.SELECTABLE | ui.SELECTED, "")` for an item of a choice, without `SELECTED` when it isn't chosen.
- One that can't be used gets `ui.DISABLED` as well, and joins its group without focus: `grid.join(mut v, cell, false)`, or `RovingItem { focusable: false }`. Otherwise an agent takes it for a second choice without a name.
- Name the group: `v.describe_label("Color")` after drawing the part around the cells.

An item with `ui.SELECTABLE` inside a named group is what makes an agent see one control with values, and not twenty buttons.

## 4. Check it

Write the tests of [testing.md](testing.md) for it: each key, a press, a disabled part, the limit, focus after a part went away, and an agent that sets its value. Then break `propose` in two or three places and see a test fail for each. Put back what you broke.

Say in your report which behavior you wrote yourself that Sinew should have had.
