# Sinew

[UI SDK](https://ui-sdk.dev) for [Blood](https://blood-lang.org): the behavior of dropdowns, dialogs, lists and other controls, for native windows. You draw them, so they look the way you want.

A dropdown is a popup, arrow keys that move through a list, typing to jump to an item, and a selection. Sinew has each of those as its own piece, and also put together as a finished control.

**Status: early.** Most of UI SDK works: popups and dialogs, menus, drawers, toasts, carousels, command palettes, comboboxes, lists, trees, tabs, fields, sliders, calendars, files and colors, dragging, and an AI agent that uses your window. [The plan](docs/plan.md) lists every part of UI SDK and where it stands. Windows comes first.

## Try it

With Blood 0.0.28:

```sh
cd examples
blood build gallery.main -o gallery
```

That is the gallery, with every component to press and try. The others are smaller: `blood build dropdown.main -o dropdown`.

| Example | Shows |
|---|---|
| [gallery](examples/gallery/gallery.blood) | Every component on a page of its own |
| [dropdown](examples/dropdown/dropdown.blood) | Dropdowns, short, long, and for several items |
| [popups](examples/popups/popups.blood) | Popovers, tooltips, dialogs, and one inside another |
| [ground](examples/ground/ground.blood) | Buttons, switches, a form, saved settings and undo |
| [focus](examples/focus/focus.blood) | Tabs, steps, shortcuts, and a sheet of cells |
| [menus](examples/menus/menus.blood) | A site menu, a menu bar, and right-click menus on files |
| [lists](examples/lists/lists.blood) | Searching a list, files and folders, a log, a timeline |
| [values](examples/values/values.blood) | Fields for text, passwords, numbers, dates and mentions |
| [search](examples/search/search.blood) | People as chips, a city that completes itself, "@" and "/" in a note, and a command palette |
| [dates](examples/dates/dates.blood) | Calendars, date pickers, and how five languages write a date |
| [pictures](examples/pictures/pictures.blood) | Choosing files, cropping a photo, and picking a color |
| [drag](examples/drag/drag.blood) | Reordering, a board, an outline, and a canvas |
| [moving](examples/moving/moving.blood) | Sliders, panes, swiping, and planning a day |
| [scrolling](examples/scrolling/scrolling.blood) | Fifty settings to Tab through, long tabs, a tall dialog, and dragging at the edge |
| [sheets](examples/sheets/sheets.blood) | Short messages in a corner, drawers, and slides |
| [watching](examples/watching/watching.blood) | A log of every change, and an agent that asks first |

To start from one, copy its folder and [`examples/look`](examples/look/look.blood), which holds the colors, sizes and buttons, and change both.

## How it works

[How Sinew works](docs/design.md) explains how you attach a behavior to what you draw, how you refuse a change, and where Sinew differs from UI SDK.

Sinew is checked against the original. A script uses UI SDK in a browser and writes down what happens after every step, and the tests must see Sinew do the same.

## Credit

Sinew is a port of UI SDK by Vercel ([source](https://github.com/vercel-labs/ui)). The idea of building components from shared behaviors is theirs, and so are the rules for how each behavior works. Parts of the code are translated from theirs and changed to work without a browser.

Sinew is an independent project. It is not made or endorsed by Vercel or by the makers of Blood.

## License

[Apache License 2.0](LICENSE), the same as UI SDK. See [NOTICE](NOTICE) for the credits.
