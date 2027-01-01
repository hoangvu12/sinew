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
- An app with a loop of its own calls `sinew.next` in place of `Runner.next`. So Tab reaches what is scrolled out of view, however fast it is pressed.
- `main` provides `sinew.Places.Live`, and functions that draw parts or handle their events say `needs { sinew.Places }`.

A part is known from the frame after the first time someone asked for it. So a popup's first frame is drawn almost invisible at its own size, and the next one in its place.

### Pictures your app makes

`v.image` draws a picture the window already has. Your app hands one over by name, and the window has it in the next frame:

```blood
fn paint(mut s: State) needs { sinew.Places } {
    if s.painted == .Some(s.picker.area_key()) { return }
    s.painted = .Some(s.picker.area_key())
    sinew.Places.show_picture("color area", s.picker.area_image(160, 100))
}
```

- Call it after your app has handled a message, also in the middle of a drag. Remember what you painted, as here, so that the same picture isn't made and handed over again.
- While drawing, `v.image("area", size, sinew.Places.picture("color area"))` shows it.
- The same name again replaces the picture. `Places.drop_picture` frees it.

It works with `sinew.run`, `sinew.run_watched` and `sinew.next`. [The pictures page](../examples/pictures/pictures.blood) does this for a photo to crop and for a color picker.

## Popups

`layers` is the window's root: the page first, then every popup as a direct child, so a popup covers the page and nothing clips it. Give it `.RightToLeft` for an app in a language read that way.

A popover or a dialog can also stay inside the page, like a feedback panel in a corner or a dialog in the preview of an app. Set `inline`, and call `backdrop` and `content` where it belongs, inside a stack: your layout places it, and the backdrop covers only that stack. Set `modal` to `.TrapFocus` as well, and the page around it stays usable.

A popup moves focus into itself, and back to its trigger when it closes. What closes it depends on its kind, and each way has its own reason: a dropdown closes on Escape, on Tab, on a press outside and when another window comes to the front, a dialog keeps Tab inside, and an alert dialog waits for an answer. When the focused item is disabled or taken away, focus goes back into the popup, so its keys keep working. After closing it stays drawn for `exit`, so the app can animate it out. `progress` is a number from 0 to 1 for a fade, a slide or a scale, and `origin` is the point the popup grows from.

Tab closes a list and goes on from the trigger: Sinew presses Tab once more when focus is back there.

Blood leaves focus on a part when its window goes to the back. A browser takes it away and gives it back later, and UI SDK depends on that. Sinew does the same.

## Following the settings of the system

Whether the system is light or dark, the person's language, a mouse or only touch, and files from outside the app: these answers come from Windows, macOS or the Linux desktop itself. That is a package of its own, `sinew.system`, so only apps that want it have to allow such calls. These two lines are the same for every system:

- `package.blood` gets the two lines for `sinew.system` from [Use it in your app](../README.md#use-it-in-your-app).
- `main` provides `sinew.system.Api, sinew.system.Live` inside `sinew.Places.Live`.

Blood draws the title bar and the focus outline for a dark page. An app that can be light calls `Places.set_light(s.scheme.resolved() is .Light)` while it draws. [The settings page](../examples/ground/ground.blood) lets the person pick light, dark or what the system says, and keeps the choice.

On a Mac the title bar lies on your page, with the window's buttons at the top left. Leave `Places.title_bar_height()` free above what you draw there; it is zero on Windows and Linux.

When the person asked the system for fewer animations, what Sinew moves changes at once instead. For your own springs, `v.spring(key, target, sinew.calm(token))` does the same.

`sinew.system.locale()` gives the `Locale` of the person's own settings, and `sinew.system.locale("de-DE")` that of a language: names of months and days, the order of a date, 12 or 24 hours, the signs in a number. Calendars, date and number fields take it. For a language read from the right, `is_right_to_left` says so, and you give `layers` and your popups that direction. [The dates page](../examples/dates/dates.blood) does this.

An app that takes files provides `sinew.system.LiveFiles` as well, and Blood's `ui.desktop`, which opens the file window. [The pictures page](../examples/pictures/pictures.blood) does this.

On Windows and Macs everything comes with the system. On Linux the answers come from what the desktop has, and nothing extra has to be installed to build the app:

| Answer | Comes from | Without it |
| --- | --- | --- |
| Light or dark, fewer animations | `xdg-desktop-portal`, which GNOME and KDE bring | Unknown |
| The file window | The same, so it is the desktop's own window | It doesn't open, and no files come |
| Language | ICU, which GNOME and KDE bring. The language doesn't have to be installed | English |
| Pasted files and pictures | X11, or Wayland where it lets apps see the clipboard. On GNOME through XWayland | No files. Text can still be pasted |
| Dropped files | X11 and Wayland | Your button for the file window still works |
| Letters that Blood's own font lacks, like Japanese or Thai | The installed fonts, picked with Fontconfig in the person's language | Boxes |
| Digits and Latin words in a line of Arabic or Hebrew | ICU | They are drawn backwards |
| Mouse or touch | The kernel's list of input devices | Unknown |

## Watching a window, and letting an agent use it

`observe` tells every change of a control: which one, from what to what, why, and whether a person, an agent or your code did it. `History` steps back and forward through those changes, or takes back only what an agent did. `agent_tools` gives a model the controls that are on the screen; it uses them with the same input a person has, and `ask_before_agents` lets your app approve or refuse a step. [The example](../examples/watching/) does all of it.

All of this reads what a control draws for a screen reader. A control of your own takes part when it tells its name, its value and its state there, and when the items of a choice have `ui.SELECTABLE`. Its changes count as your code's. `agent_mark` hides a part from an agent, keeps its value secret, or says what a person has to agree to.

## Testing your own app

`test_window(state)` opens a window that no screen shows, and `play` uses it: press, type, drag, wait. Then read the state, where focus is, where a part is drawn, and what a screen reader hears. The parts you draw in a popup start at `popup_content_id(popup)`. Sinew's own tests run on it.

## Checking against UI SDK

`compare/` plays the same steps in both. A script opens UI SDK in Chrome, presses, types, drags and scrolls, and after every step writes down what is open, focused, highlighted and selected, where the popup is, how far the list is scrolled and which changes were reported. The test plays those steps in Sinew and must see the same.

A case is there because a person would notice if it went wrong, and because no other case notices it. To check that, break the code on purpose, one line at a time: every break a person would notice has to fail a case, and a case that never fails alone can go.

```sh
cd compare && npm install && npx playwright install chromium && npm run record && cd ..
blood test
```

GitHub runs all tests on Windows, Linux and a Mac for every push to `main` and every pull request, and builds the gallery and the skill's starter there (`.github/workflows/tests.yml`).

`npm run record select` records one component. `npm run record select 100` adds 100 random walks to it, to search for differences nobody thought of. A walk that finds one becomes a written case, and the walks are not kept.

### Adding a component

1. `compare/<name>.jsx` draws the page with UI SDK. It calls `show(Page)` from `page.jsx`, gives every part a `data-part`, and defines `window.snapshot()`: what a person would notice, in a fixed order, with the reported changes last.
2. `compare/<name>.mjs` exports `{ cases, style }`. A case is `[name, settings, steps]`. The settings are the page's props, and only the ones that differ from its defaults are written. `platform: "apple"` gives both sides the keys of a Mac, on every system. A page that saves something also needs `origin`, the address it is opened at.
3. `sinew/<name>_tests.blood` draws the same page with Sinew. It has a struct for the page, `impl TestPage` with where each part is and its own step words, and a snapshot that says the same words in the same order. `sinew/select_tests.blood` is the example.

A component of Sinew also says why and by whom it changed, for [who watches](#watching-a-window-and-letting-an-agent-use-it):

- In `apply`, it calls `report(change.reason, change.source)` when something visible changes, after the `apply` of a popup inside it.
- A change that is final only later, like the end of a drag, goes through `report_until_commit`.
- A part that opens something calls `describe_opener` in place of `describe`.
- A field with a secret says so: `note_part(v.last_id()) { mut note => note.is_secret = true }`.

`first_difference` in `sinew/compare_tests.blood` opens the window, plays a case and says at which step the two differ. A failing test prints that for every case.

| Step | Does |
|---|---|
| `press trigger`, `double item:a`, `move 5,40` | Presses, presses twice or points at a part or a place in the window |
| `sweep 40,116 190,116` | Drags from one place to another |
| `down`, `up` | Holds the mouse button and lets go, for dragging |
| `key Control+ArrowDown`, `type apple` | One key, or text letter by letter |
| `hold Shift`, `release Shift` | Keeps a key down during the next steps |
| `wheel 100 100`, `wait 600` | Turns the wheel, or waits, in milliseconds |
| `roll 0,100` | Turns the wheel by one notch and lets it glide out |
| `resize 640x380` | Changes the window's size |
| `window inactive`, `window active`, `back at 5,40` | Another window comes to the front, goes away, or this one is pressed |
| `activate trigger` | A press by a screen reader |
| `system dark` | The system is set to dark or light. Your page handles it |

Any other word is the page's own: a function in `window.steps`, and a message from `TestPage.step`.

To compare a movement on its way, the page uses `compare/clock.js`, a clock that stands still between the steps, and `compare/<name>.mjs` exports `within: 3`: numbers may be 3 points apart.

A helper that turns one value into another needs no page. Without a `.jsx` file, `compare/<name>.mjs` exports a `table`: for each question, UI SDK's function (`answer`) and the `rows` to ask it. The test gives each row to Sinew:

```blood
test "numbers are written like UI SDK's" {
    provide { std.sys.Host } {
        let found = table_differences("number") { question, given => number_answer(question, given) }?
        std.test.assert_msg(found.is_empty(), found)
    }
}
```

UI SDK is pinned at commit `15e4f4b19f7c0f1efaa51ce092f0d967758267c9`.

## Where Sinew differs

| What happens | UI SDK | Sinew | Why |
|---|---|---|---|
| The window gets taller and then shorter again, with nothing pressed in between | The list forgets how far it was scrolled | The list returns to where it was | Losing your place helps nobody |
| End pressed while the list still glides from the wheel | The list stops short, and the highlighted item is out of view | The highlighted item is in view | Chrome adds the rest of the wheel to where the key went |
| Tab after a press on nothing | Goes on from where you pressed | Starts at the top of the window | That is how Blood does it |
| A press on a disabled row | Focus moves to that row | Focus stays on the highlighted row | Blood gives a disabled part no input |
| A screen reader presses a control | Reported as `virtual` | Reported as `Mouse`, on a popup's trigger as `Programmatic` | Blood sends it as an ordinary press |
| A screen reader reaches a field | Hears label, description and problem apart | Hears them as one text | Blood has one text for each part |
| The same problem, shown by the app, comes back | Nothing is said | It is said again | The person hears that it is still wrong |
| Your code moves focus after a mouse press | Not from the keyboard | Counts as from the keyboard, unless you call `Places.move_focus` first | Blood doesn't say who moved focus |
| A form is sent or reset | The form does it | You call `Field.submit` and `Field.reset` | Blood has no forms |
| An avatar's image | The avatar loads it | You load it and tell the avatar how it goes | In a native app images come from anywhere |
| Space on a tab, a star or an accordion's trigger | Acts when Space is let go | Acts when it is pressed | That is how Blood does it |
| The keys of a shortcut are held | It runs once | It runs again and again | Blood doesn't say that a key is held |
| Enter or Space as a shortcut, with a button focused | The button is pressed | The shortcut runs | Blood asks shortcuts first |
| A shortcut with a sign, like "/" | Found on any keyboard | Found where a US keyboard has it | Blood gives the key, not the sign |
| The Windows key in `format_shortcut` | "Meta" | "Win" | That is its name on Windows |
| The mouse in the gap between two stars of a rating | The preview stays | The preview goes away until the next star | Only the stars listen |
| A selected tab or the current step is removed | Noticed by itself | You call `Tabs.check` or `Stepper.check` | Nothing watches your list |
| The focused tab is removed, then Tab | Goes on from that place | Starts at the top of the window | Blood forgets the place |
| A press on a radio button of a disabled group | Focus stays where it was | Nothing has focus | That is how Blood does it |
| Another copy of your app saves a preference | Heard at once | Heard when you call `Preference.read` | Nothing watches the file |
| A press on a button inside an item, then a drag | Drags the item | Doesn't | The button takes the press |
| The dragged item is deleted | Its copy stays under the mouse until you let go | Its copy goes at once | There is nothing left to draw it from |
| Your code moves an item that is picked up but hasn't moved yet | It is followed to its new place | It stays where it was picked up | Not built. It is rare |
| Tab after an item was carried to another list | Goes on from the item | Goes on from where the item was | Blood treats it as a new part |
| A list fills up while an item is held over it | The item goes back at once | It goes back at the next input | Nothing watches your lists |
| A press on an item that the keyboard has picked up | It stays picked up | Puts it back | Focus leaves the item first |
| Your code moves an item that has focus to another list | Focus can get lost | Focus stays on the item | Losing your place helps nobody |
| An item is held near the edge of a list | The list scrolls so much per frame | It scrolls so much per 16 ms | The same speed on every screen |
| A press on empty canvas | Focus stays where it was | The canvas gets focus | That is how Blood does it |
| `+`, `-`, `0` or Space with an item of the canvas focused | Zooms or pans | Only when the item hands the key on with `Viewport.wants` | Blood gives keys only to the focused part |
| The middle button on an item that takes presses itself | Pans | Only when the item hands it on with `Viewport.wants` | Blood gives a press to one part |
| An item is picked up, moved or dropped, or a cell range or a lasso changes size | Read out by itself | You call `Places.announce` with `Change.message()`, or `lasso_message` for a lasso | You pick the words |
| A calendar's month turns under a mouse that rests, while a range is being picked | The day now under the mouse is previewed | It is previewed when the mouse next moves | Blood sends no mouse move when only the page changes |
| Dates that can't be picked | Can be given as a function | You list them with `.On`, or use `.Between`, `.Weekdays`, `.Before` or `.After` | A calendar in your state has to be comparable, and Blood can't compare functions |
| Today in a calendar | Taken from the clock | You pass it to `Calendar.new` | Your app decides when a new day starts |
| The lists of months and years above a calendar | The browser's own dropdowns | You draw them, for example with a `Select`, from `month_choices` and `year_choices` | Blood has no dropdown of its own |
| A press on a day that has focus from the keyboard | The outline stays | The outline goes | That is how Blood does it |
| The part that opened a popup is removed | A hidden one closes the popup, a removed one leaves it open | Both close it | Blood only knows that a part isn't drawn |
| Enter or Space on a part with a tooltip | Closes the tooltip | Leaves it open, unless a press opens and closes it | The key belongs to the other control |
| A press on a tooltip | Does nothing | Goes to what is under the tooltip, which closes | People press the button that it covers |
| Tab reaches a part with a hover card | The card opens after its delay | It opens at once, like a tooltip | The delay is there for a mouse that only passes by |
| The mouse leaves a menu and its submenu | Both stay open | The submenu closes after 400 ms | The mouse is done with it |
| A mouse press on a part that shows its outline from the keyboard | The popup it opens shows an outline too | No outline | Chrome's habit |
| A popup opened with Ctrl and a key | No outline | Outline | Chrome doesn't count Ctrl as keyboard use |
| A screen reader meets a question that has to be answered | "Alert dialog" | "Dialog" | Blood has no such role |
| Names, order and signs of a language | From the browser | From the system, or from you. Without either, American English | Blood's own library has only English. The words of Windows can differ from Chrome's |
| A range in Japanese | "2026/10/16～2026/10/20" | "2026年10月16日 – 20日" | It is made from the long date of the language |
| The percent sign and the comma in Arabic | "٪" and "،" | "%" and what the system gives | Windows has no answer for them |
| A date with a time | Order and separator of the language, in Vietnamese the time first | The date first, then `before_time` | Windows has no pattern for both together |
| Arabic digits typed in a date field | Ignored | Read | It would be odd to show digits that can't be typed |
| The names of a date's parts and the letters of its hint ("TT.MM.JJJJ") | In the language | In the language on Linux and Macs. In English on Windows, unless you fill `units` | Windows doesn't give them |
| Escape in a field with a clear button | Empties it | Empties it if you set `escape_clears` | The field can't know that you drew the button |
| Enter in a number or a date you are typing | Finishes it, and sends the form | Finishes it. The next Enter reaches your app | A part takes a key or leaves it |
| A press or an arrow key in a read-only field | Shows a caret | Shows none | That is how Blood does it |
| A refused change in a token field | The caret moves | The caret stays | Nothing was typed |
| Shift and an arrow beside a token | Two presses to select it | One press | Chrome stops once at its edge |
| The mouse is dragged into the middle of a token | All of it is selected at once | Half of it looks selected until you let go, then all of it | Moving the selection would end Blood's drag |
| The mouse is dragged out below a field | Selects to the end | Selects as far as the mouse is to the side | That is how Blood does it |
| Keys in a read-only text area | Scroll it | Move the caret, which isn't drawn, and select | That is how Blood does it |
| Escape with text selected in a field | Leaves the selection | Drops it | That is how Blood does it |
| Undo in a text area after an input method corrected a letter with Backspace, as Vietnamese ones do | Stops in the middle of the word | Takes back the whole word | Nobody typed that Backspace |
| Undo after a text area is cleared with its button | Nothing comes back | The text comes back | Clearing is an edit like any other |
| End on a wrapped row of a text area | Stops after the space | Stops before it | Blood has no place for the end of the row above |
| Up with the caret exactly where the first row wraps | Brings back an earlier text | Goes up a row first | The caret is drawn on the second row |
| Page Up and Page Down in a text area | Go to the nearest letter | Go to the first letter at or past the old place | Blood doesn't tell which letter is at a point |
| Text that an input method still composes | Part of the value | Part of it once it is chosen | Blood keeps it apart |
| The height of a text area after an edit | Follows at once | Follows one frame later | It is known once the text is drawn |
| `autoResize` of a text area | Off unless you ask for it | Always on, between `min_h` and `max_h`. The same number for both gives a fixed height | Two numbers say it all |
| A third quick press on a value edited in place | Everything stays selected | Places the caret | The second press opened the field, so it is the field's first |
| A replaced character of a code is refused | The caret moves on | The caret stays | The same as in the other fields |
| Shift and arrows in a code | Selects several boxes | The boxes don't show it | Blood doesn't tell when the selection changes by itself |
| Digits in other scripts in a code | All become 0 to 9 | Arabic, Persian, Hindi, Bengali, Thai and wide digits do | Blood has no table for the others |
| A percent field without a step | Steps by 1% | Steps by 100%, so give it a step of 0.01 | A percent is a fraction |
| A photo that a phone saved sideways | Turned upright before the cut | Cut as it is stored | Blood's image package doesn't read that note |
| A slider, a divider or an area is disabled in the middle of a drag | The drag ends at once | It ends at the next move or when you let go | Nothing watches the state |
| Two thumbs of a slider lie on each other | The last used is on top | The later one is on top | Blood draws in order |
| A divider or an empty track of spans is dragged | Focus stays where it was | It has focus during the drag, and gives it back | Blood gives a pressed part focus |
| The panes get wider or narrower with the window | Reported as a change | Not reported | Their shares stay the same |
| Space with a button inside a scroll area focused | Scrolls when the button doesn't want it | Doesn't scroll | The button has the key |
| A list with Blood's own scroll inside a scroll area | The inner one scrolls first | The outer one takes the wheel | Use a `ScrollArea` inside too |
| Arrow keys in a list of previews or swipe rows | You add them | They are built in, and Tab goes to one item | One part instead of two |
| An option of a preview is pressed | It doesn't take focus | It does | Blood gives a pressed part focus |
| A row is swiped open, and another button on the page is pressed | The row closes | It stays open unless you send `.Close` | The button takes the press |
| A span is dropped on another track | Focus can get lost | Focus stays on it | Losing your place helps nobody |
| A screen reader presses a button that wants to be held | A press that starts and ends | One click | Blood sends it as one event |
| What a watched change says | The value in the code, like `2026-10-16` | The words on the screen, like "Friday, October 16, 2026" | Sinew reads the screen, so every control takes part without code of its own |
| An agent sets a date field | One control | Month, day and year are three controls | They are three fields on the screen |
| An agent picks a day in another month | Sets it at once | Has to press "Next month" first | It can do what a person can do |
| An agent looks for something in a closed tab, section or list | Finds it and says where it is | Finds only what is drawn | Blood doesn't draw what is closed |
| Tooltips and hover cards open | Told to who watches | Not told | They hold no value |
| Names of kinds for an agent | `select`, `checkbox`, `dialog` and so on | `button`, `opener`, `switch`, `choice`, `slider`, `input` | The screen doesn't say which component drew it |
| Home in a tree whose first item is an open branch | Scrolls to the middle of the branch with all in it | Scrolls to the branch's own row | Only the row has a place |
| A press on a disabled item of a tree | Focuses it | Doesn't | Blood gives a disabled part no input |
| Your code closes a branch that is loading | It stays busy | It loads on and finishes | Theirs looks like a mistake |
| Rows above the view change, in a long list | The view can jump | The view stays still | Losing your place helps nobody |
| A long list glides, and rows turn out higher on the way | The glide stops short | It goes the whole way | The same |
| `scroll_to` in a log that follows its end | Does nothing until you call `release` | Lets go of the end | One call for what you want |
| A press on an option of a scroll picker | Focus comes when it settles | Focus comes at once | That is how Blood does it |
| A branch opens with everything in it | Reported twice | Reported once | One key is one change |
| An agent picks in a tree that has only checkboxes | It can | It can't | A person can't either |
| An agent opens or checks one of two items with the same label | Not compared | Refused, with the values to choose from | It would be a guess |
| Your app draws its own words when a search finds nothing | Those are read out | "No results" is read out too, unless `Select.tells_results` is off | Sinew doesn't know what you draw |
| A right-click menu closes | Focus goes to the next part after the area, or nowhere | Focus goes back to where it was | Losing your place helps nobody |
| Another menu of a menu bar opens | One closes and one opens | One change: the open menu is another | One menu moves along the bar |
| A link of a navigation menu is pressed | The browser follows it | You read `Change.link` and go there | A native app has no addresses |
| A link in a menu inside another is pressed | Both menus close | You close the outer one | Each menu knows only itself |
| The outer menu switches while focus is in the inner one | The inner one closes with `parent-close` | It closes with `focus-out` | Focus leaves before the panel is gone |
| The outer menu closes the inner one | Told as the mouse's | Told as `Programmatic` | The person didn't press the inner one |
| Shift+Tab from the part after an open navigation menu | Goes into the open panel | Goes to the last trigger | The order of the page in the browser |
| The pointer crosses another trigger and comes straight back | Opens at once | May wait up to 100 ms | The same rest that lets it cross |
| A navigation menu opens again soon after its outer panel closed | Waits | Opens at once for 300 ms | Not built. It is rare |
| A navigation menu that starts open | Set at the start | Call `open` after the first frame | Its trigger has to be drawn first |
| Shift+Tab to Save in a dialog taller than the window | Focus goes there, but nothing scrolls | It scrolls to Save | You see what you are about to press |
| A lasso is held at the edge | Doesn't scroll by itself | Scrolls | The same as for cells |
| A drag is held over the scrollbar | Not compared | Scrolls like the edge beside it | Sinew's scrollbars lie over the content |
| A log goes to its end with fewer animations | Not compared | Lands about 10 points off where a glide would | Rows that were never drawn have an estimated height |
| A saved choice is read back | A change with the reason `restore` | `Preference.new` starts with it, and no change is reported | There is no page from a server to match first |
| A bottom drawer is caught while it opens | It jumps up to 38 points | It stays under the pointer | The jump looks like a mistake |
| A drawer changes size while it is dragged | `progress` and the like follow at the next mouse move | They follow at once | They would be wrong until then |
| A drawer without its own backdrop lies over another drawer, and the outer one is pressed | The press goes through | The press is kept | Every modal popup of Sinew keeps it |
| Content that scrolls inside a drawer is dragged | It scrolls, and rolls on after a throw | The drawer moves, or nothing does. The wheel scrolls | With a mouse nobody drags content to scroll it |
| A carousel without `wraps` is dragged past its last page | It doesn't stretch there, but it does at the first page | It stretches at both ends | One rule for both ends |
| A page turn is caught and dragged back | It goes back, and then to the new page again | It goes where you dragged it | You let go there |
| Next is pressed while the slides still glide from the wheel | The press is forgotten | It goes to the next page | The press came last |
| Slides change places | Without `loop` the same slide stays, with `loop` the same page number | The page number stays | One rule. Set the page yourself to keep the slide |
| Slides are removed | The carousel can stand still until something scrolls it | It goes on | Theirs looks like a mistake |
| A carousel changes size | Your app hears that a page came to rest | Only after a movement | Nothing moved |
| The wheel turns the slides | The browser snaps to a page | The slides glide with the wheel, then spring to the page | Blood has no snapping |
| Tab in a carousel that goes round | In the order of the slides | In the order on the screen | Blood goes by the order things are drawn in |
| A carousel plays from the start, and the person wants fewer animations | It doesn't start | You decide, with `Places.reduces_motion()` | Your app sets `playing` |
| A drawer goes to another stop, or a carousel starts or stops playing | Told to who watches | Not told, and a carousel's page only when it has dots | Sinew reads the screen, and no control there shows it |
| A popup opened from an inline dialog closes by a press on that dialog's backdrop | Focus goes to the dialog itself | Focus goes back to the button that opened the popup | That is where the person was |
| A press beside an alert dialog that keeps only Tab inside (`TrapFocus`) | Told to the app as an attempt to close it | Not told | Sinew tells it only when the page is blocked |
| Tab past the last toast | Leaves the page | Starts at the top of the window | That is how Blood does it |
| The month turns because a date picker opens | Reason `imperative` | The reason it opened | It says what the person did |
| Your code turns the month while a date picker is open | Focus is lost | Focus stays in the popup | Losing your place helps nobody |
| Alt+Down in a date picker's field after a mouse press | No outline on the day | Outline | The keyboard was used last |
| A calendar is opened by key, and closed by a mouse press beside it | The button gets an outline | No outline | The mouse was used last |
| Files that are too large are dragged over a file input | They seem to fit until they are dropped | They show as rejected before | The system tells names and sizes during the drag |
| A picture is copied together with text, and pasted in a text field | Can count as a file | The text is typed | In a field, text comes first |
| Files are dropped on a popup that lies over a file input | The popup gets them | The file input gets them | Its place counts, not what covers it |
| R with Caps Lock on, in the cropper | Turns the image on | Turns it back, like Shift+R | Blood gives the letter, not the key |
| The image to crop is turned or mirrored | The browser turns it | You draw the picture that `turned_image` returns | Blood can't turn or mirror a picture |
| The ratio of a crop changes | You change a prop | You send the event `Aspect` | The crop has to be fitted at that moment |
| The area and the tracks of a color picker | Gradients | A picture from `area_image`, and tracks with as many colors as you ask for. 25 look exact | Blood mixes the colors of a gradient differently from what a press picks |
| The color space changes, and changes back, on a gray | The hue is lost | The hue stays | Theirs looks like a mistake |
| Focus leaves from a chip of a combobox while its list is open | The list stays open | It closes | An open list with nobody in it helps nobody |
| A list grows above what you see | The rows you see stay in place | The scroll position stays | The browser does it, not UI SDK |
| The wheel glides away from the end of a list that loads page by page | No new page | May ask for the next page | Not built. One page comes early, and nothing is lost |
| Your code refuses a typed text | The caret goes to the end | The caret stays | Losing your place helps nobody |
| Right takes a completion in a field read from the right | The caret moves the way the text runs | The caret goes forward | Not built. The completion is taken in both |
| A command palette that was opened over an open dropdown closes | Focus goes to the button that opens the palette | Focus goes back to the item of the dropdown | That is where the person was |
| Ctrl+Enter in a command palette | Runs the highlighted command, unless any shortcut of the app has these keys | The same, but only the shortcuts of the palette's own commands count | The palette doesn't know the others |
| The height of a list in a popup | You set a style | You say how high the rows are, and Sinew limits it to the window | Blood has no greatest height |
| How many chips fit in a line | Measured | You give their widths to `chips_that_fit` | A width isn't known before it is drawn |
| The highlight of a combobox moves | `onHighlight` is called | You read `highlighted` | It is in the state you hold |
| The letters and words a trigger menu takes | `pattern`, a regular expression, and `spaces` | `letters`, a list of extra letters, and `words`, a number | A list and a number say it all |
| Your own way to insert a choice | `insert`, a function | You replace `Change.inserts` | A change is data in Sinew |

## Not solved yet

- Several windows: `Places` and `layers` know one window, and Blood doesn't tell an app which window a message came from.
- An inline popup with `Full` or `Pointer` that is itself inside another popup blocks the page, but not the rest of that other popup. `TrapFocus`, which is what `inline` is meant for, isn't affected.
- The order of a list, a tree or a board isn't told to who watches, and an agent can't change it unless your app has buttons for it.
- Two radio groups in one toolbar count as one choice for an agent.
- Moving, resizing by a corner and the selection of the cropper show no cursor of their own: Blood has none for them.
- Tab leaves a popup, an item lifted with the keyboard or a row that is scrolled out of view when the next frame is drawn, so two Tabs that come while the window stands still for a moment count as one there.
- Letters typed before a field that just opened is on the screen are lost, like in a dialog or an edit in place. It takes a window that stands still for a moment: Blood handles all the keys that waited before it draws again.
- Calendars other than the Gregorian one, like the Buddhist years in Thailand.
- What is wrong with a date, names of colors and names of buttons like "Next month" are English, unless you write your own.
- Words in Arabic and Hebrew are drawn backwards on Windows: Blood draws every word from the left.
- On Linux, Arabic and Hebrew text that wraps shows its lines from bottom to top. Blood also cuts the feet of Arabic letters off when their box is as low as the line. Give the box more height, as the weekdays in [the dates page](../examples/dates/dates.blood) do.
- Undo in a field of one line stops in the middle of a word that an input method corrected with Backspace. That is `Input`, with Blood's own undo. `TokenInput` and `Textarea` take back the whole word.
- A read-only text field of one line can't be selected or copied. A read-only `Textarea` can.
- Tokens in a field of several lines: `TokenInput` has one line, because Blood has one style for the whole text of its editor and doesn't tell where a part of it is.
- Typing gets slow in very long texts: Blood lays out all of it again for every letter. With 5,000 lines a letter took about 40 ms on a computer without a graphics card. Blood draws at most 65,536 rows or 1 MB of text in a frame.
- In Arabic and Hebrew lines of a text area, Home, End, Page Up and Page Down can be a few letters off, because Blood gives the places of letters there only roughly.
- Files that aren't on the disk, dragged from a mail or a browser, aren't taken. As a pasted picture only PNG is read, on a Mac also TIFF.
- The file window doesn't belong to the app's window, except on Linux with X11, and it has no choice "All files". Its title is English on Linux.
- Two sliders for the same channel in one color picker share a name, so only one of them works right.
- A screen reader calls a slider, the cropper's selection and its handles "group".
- Copied tokens are pasted as plain text, because Blood's field picks what is copied.
- A drag that changes a number stops at the edge of the screen, because Blood can't hold the mouse.
- Going from one item to another with the same label isn't told to who watches: it reads the words on the screen, and those stay the same.
- A list box, a dropdown and a tree draw all their rows. For thousands, draw them with `Virtualizer`; the two aren't connected.
- A screen reader isn't told which row of a combobox is highlighted, because focus stays in the field. It hears the number of results.
- What Sinew says about results, and `label_summary`, is English. Turn it off with `tells_results`, and say your own with `Places.announce`.
- A press on a disabled button beside a field takes focus out of the field.
- `cmds.focus` on a chip goes on to the next part that Tab reaches. The arrow keys reach chips.
- A long list doesn't notice that a row out of view got higher until the row is drawn.
- A screen reader hears a tree and a waterfall as plain rows, and it can't hear about a highlight that has no focus. Blood has no words for either.
- A disabled menu item isn't told as disabled to a screen reader or an agent, because the arrow keys still have to reach it. Pressing it does nothing.
- A screen reader hears menu items as buttons, switches and radio buttons, without the names of their groups, and the link of the current page as selected.
- A drag that starts on a button moves nothing around it: the innermost part takes the press. For a link in a slide there is `Carousel.link`.
- Next and Previous keep focus at the end of a carousel, but a screen reader doesn't hear that they are disabled there.
- On Linux, a wheel turned sideways does nothing, because Blood drops it there. Shift with the wheel works.
- Links in a panel that is leaving can't be pressed, but other controls in it still can.
- A pen or a finger is reported as a mouse, because Blood doesn't tell them apart on Windows.
- The wheel doesn't follow Windows' setting for scrolling a screen at a time. Blood's own `v.scroll` still glides with fewer animations.
- Tab doesn't reach the rows of a `v.list` that are out of view, and it doesn't scroll while an item is held near its edge. `v.scroll` and `Virtualizer` do.
- An item that lies wholly outside the canvas can't be reached with Tab.
- The items of a `Transfer` have to sit directly in their list, with their value as key.
- A screen reader can't hear that a part is disabled when it can still take focus, such as a disabled tab.
- A screen reader can't hear which date is today, nor that a date with focus can't be picked, and it reads the days one by one and not as a table.
- On Linux, Space stays held on a canvas after it is let go: Blood doesn't say so there.
- On Windows, a mouse that is plugged in while the app does nothing shows only when the window is drawn again.
