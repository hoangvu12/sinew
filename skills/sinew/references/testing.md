# Test a window

`sinew.test_window` opens a window that no screen shows and uses it as a person would. Focus, popups, timers and what an agent sees work as in the real one. [starter/starter_tests.blood](../starter/starter_tests.blood) is the template: its `play` helper hands your `draw` and `on` to the window once.

## Write one

- Tests lie beside the app in `<name>_tests.blood`, in its namespace, each inside `provide { sinew.Places.Live }`.
- **Acts**: `.Press { id }`, `.Hover { id }`, `.Drag { id, x, y }`, `.Key { name: "Shift+Tab" }` (`"Mod+s"` is Ctrl+S, and ⌘S on a Mac), `.Type { text }`, `.Wait { time }`, `.Send(msg)`. `blood show --docs sinew.TestAct` has the rest.
- **Ids** are the keys you drew with, from the root down: `ui.key("layers").child("page").child("form").child("add")`. Inside a popup they start at `sinew.popup_content_id(window.page.clear)`.
- **Read**: `window.page` is your state, `window.focused()`, `window.speak(id)` is what a screen reader says (with "?" for every byte of letters like "é" and "€", only in this test helper), `window.said` what was announced, `window.rect_of(id)` where a part lies, `.None` when it isn't drawn.
- **Wait for what fades in.** Tab can't reach a popup or a message before it has: `.Wait { time: std.time.millis(500) }`.
- A test never reads the clock: give `start` a fixed day.

## What to test

A test asserts what a person would notice, and fails when that breaks:

1. The window's main task from start to end, **by keyboard alone**.
2. The same by mouse, where it takes another way.
3. What must not happen: the empty form that is refused, the dialog that is cancelled, the seat that is taken.
4. Undo brings back exactly what was there, in its old place.
5. Where focus is after a popup closes and after a row is removed. A keyboard user must not start over at the top.
6. The agent test from [agent-ready.md](agent-ready.md).

Leave out what only repeats the code, such as "a new state is empty", and what Sinew tests itself, such as "Escape closes a dialog". For a component of your own, test every key.

**Then break the code once per test** and see it fail. A test that passes both ways tests nothing.

## Look at the real window

Tests don't see color, overlap or cut words. Build the app, open it and take pictures. On Linux without a screen: `Xvfb :7 -screen 0 1400x1000x24 &`, start the app with `DISPLAY=:7`, use it with `xdotool` (`mousemove x y click 1`, `key Tab`, `type "Emma"`), and take a picture with ImageMagick's `import -window root out.png`. Wait half a second after each step, or you photograph an animation. Leave `xdotool`'s keys at least 30 ms apart (`key --delay 30`): Tab leaves a group on the next drawn frame, so faster ones get lost.

Look for: text that is cut or wraps, parts that touch or overlap, a popup that leaves the window, no visible focus while you press Tab, a color that can't be read, and anything that jumps.
