# How Sinew works

UI SDK attaches behaviors to elements that stay on a page. Blood has no such elements: an app draws its whole window from its state, and gets messages back. So Sinew keeps UI SDK's rules and changes the shape around them.

## A behavior is a value in your state

A `Select`, a `Popup` or a `Selection` is a plain struct. Its public fields are its settings and what it holds now. You draw every part yourself and attach the behavior to what you drew:

```blood
fn draw(s: State, mut v: ui.View<Msg>) needs { sinew.Places } {
    sinew.layers(mut v) { mut v =>
        v.col("page", ui.Box.fill()) { mut v =>
            v.row("button", ui.Box.fixed(160.0, 32.0)) { mut v => v.text("value", "Pick a fruit", v.style(ui.Style {})) }
            s.fruit.trigger(mut v) { move event => .Fruit(event) }
        }
        s.fruit.content(mut v, s.items, ui.Box {}, { move event => .Fruit(event) }) { mut v =>
            for item in s.items {
                s.fruit.item(mut v, item, ui.Box {}, { move event => .Fruit(event) }) { mut v => v.text("label", item.label, v.style(ui.Style {})) }
            }
        }
    }
}

fn on(mut s: State, move msg: Msg, mut cmds: ui.Cmds<Msg>) needs { sinew.Places } {
    match move msg {
        .Fruit(event) => { let _ = s.fruit.on(move event, s.items, mut cmds) { move event => .Fruit(event) } }
    }
}
```

The closure that wraps an event in your message says which control it came from. Sinew never picks a color, a size or an effect.

## You can refuse a change

`on` is two steps in one. Take them apart to look at a change before it happens:

```blood
let change = s.fruit.propose(move event, s.items)
if change.values is .Some(values) && values.contains("grape") { change.values = .None }
s.fruit.apply(change, mut cmds) { move event => .Fruit(event) }
```

`propose` changes nothing. A change says why it happens (`reason`) and what the person used (`source`), in UI SDK's words. This is what a controlled value is in UI SDK.

## Bigger controls are made of smaller ones

A `Select` holds a `Popup`, a `Listbox`, a `Selection`, a `Typeahead` and a `Scroll`, and adds only what happens between them. Each works without the others.

## Parts have to know where they are

A popup sits beside its trigger, and a list scrolls until a row is in view. Both need to know where something was drawn, and Blood tells that to the code that runs the window, not to the code that draws it. `Places` carries it across:

- `sinew.run` starts a window like `ui.app.run` does, and notes after every frame where the parts are.
- A part asks `Places.of(id)` while it is drawn or handles an event. When a place changed, the window is drawn once more.
- An app with a loop of its own calls `sinew.look` after every `Runner.next`.
- `main` provides `sinew.Places.Live`, and functions that draw parts or handle their events say `needs { sinew.Places }`.

A part is known from the frame after the first time someone asked for it. So a popup's first frame is drawn almost invisible at its own size, and the next one in its place.

## Popups

`layers` is the window's root: the page first, then every popup as a direct child, so a popup covers the page and nothing clips it. Give it `.RightToLeft` for an app in a language read that way.

A popup moves focus into itself, and back to its trigger when it closes. It closes on Escape, on Tab, on a press outside and when another window comes to the front, each with its own reason. When the focused item is disabled or taken away, focus goes back into the popup, so its keys keep working. After closing it stays drawn for `exit`, so the app can animate it out. `progress` is a number from 0 to 1 for a fade, a slide or a scale, and `origin` is the point the popup grows from.

Tab closes a list and goes on from the trigger: `look` presses Tab once more when focus is back there.

Blood leaves focus on a part when its window goes to the back. A browser takes it away and gives it back later, and UI SDK depends on that. `look` does the same.

## Checking against UI SDK

`compare/` plays the same steps in both. A script opens UI SDK in Chrome, presses, types, drags and scrolls, and after every step writes down what is open, focused, highlighted and selected, where the popup is, how far the list is scrolled and which changes were reported. The test plays those steps in Sinew and must see the same.

A case is there because a person would notice if it went wrong, and because no other case notices it. To check that, break the code on purpose, one line at a time: every break a person would notice has to fail a case, and a case that never fails alone can go. There are no tests of single functions.

```sh
cd compare && npm install && npx playwright install chromium && npm run record && cd ..
blood test
```

`npm run record -- 100` adds 100 random walks to the recording, to search for differences nobody thought of. A walk that finds one becomes a written case, and the walks are not kept.

UI SDK is pinned at commit `15e4f4b19f7c0f1efaa51ce092f0d967758267c9`.

## Where Sinew differs

| What happens | UI SDK | Sinew | Why |
|---|---|---|---|
| The window gets taller and then shorter again, with nothing pressed in between | The list forgets how far it was scrolled | The list returns to where it was | Losing your place helps nobody |
| End pressed while the list still glides from the wheel | The list stops short, and the highlighted item is out of view | The highlighted item is in view | Chrome adds the rest of the wheel to where the key went |
| Tab after a press on nothing | Goes on from where you pressed | Starts at the top of the window | That is how Blood does it |
| A screen reader while a list is open | Can still read the page behind it | Reaches only the list | Blood hides what is behind a part that blocks presses |
| A press on a disabled row | Focus moves to that row | Focus stays on the highlighted row | Blood gives a disabled part no input |

## Not solved yet

- Several windows: `Places` and `layers` know one window.
- A pen or a finger is reported as a mouse, because Blood doesn't tell them apart on Windows.
- The wheel always glides. It doesn't follow Windows' settings for fewer animations or for scrolling a screen at a time.
- Typing "e" doesn't find "Éditer". It will come with the text helpers.
