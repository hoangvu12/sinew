# What gets ported

Every behavior and every component of [UI SDK](https://ui-sdk.dev) at commit `15e4f4b`, and what happens to it in Sinew. It runs on Windows and Linux. Mac and phones come later.

- **Done**: works, and does the same as UI SDK in every recorded case.
- **Planned**: the number is the batch it is in.
- **Windows version**: does the same job another way.
- **Left out**: exists only because of the browser, or Blood already does it.

Names keep UI SDK's words in Blood's spelling: `createRovingFocus` becomes `RovingFocus`.

## Batches

1. The behaviors, and the components that need only one group of them. The groups share no files:
   - **Ground**: the test window, saving and undoing, the plain controls.
   - **Popups**: layers, popover, tooltip, hover card, dialogs.
   - **Focus**: arrow keys through rows, grids and tabs, shortcuts, cell ranges.
   - **Lists**: filtering, long lists, trees, selecting ranges.
   - **Drag**: reordering, moving between lists, the canvas.
   - **Moving**: moving, resizing, sliders, motion.
   - **Values**: numbers, dates, colors, languages, text fields.
2. The components that need several groups: menus, comboboxes, calendars, drawers, toasts and the like.
3. Watching changes, history, agents, the helper for testing your own app, and the skill that teaches coding agents to use Sinew.

A group is finished when its cases are recorded in UI SDK, Sinew does the same in all of them, it was watched in a real window, and the tests passed on Windows. [What earns a case its place](design.md#checking-against-ui-sdk) is the same for every group.

## Behaviors

### Focus and keys

| UI SDK | Sinew |
|---|---|
| `createTypeahead` | Done |
| `createRovingFocus`, `createGridFocus`, `spatialMove`, `nearestInDirection`, `createFocusRecovery` | Done. `spatialMove` is `RovingFocus` with `orientation: .Spatial` |
| `registerShortcut`, `matchesShortcut`, `formatShortcut` | Done, without `repeat` and `allowInInput`: Blood doesn't say that a key is held, and gives a text field its keys first |
| `byCell` | Left out. Blood draws from state, so there is no single cell to update |
| `keepFocus` | Left out. Blood keeps focus by a part's name |
| `inputHints` | Left out until phones. Windows picks its touch keyboard itself |
| `ariaKeyshortcuts` | Left out. It writes a web attribute |

### Text

| UI SDK | Sinew |
|---|---|
| `createInputHistory`, `fuzzyScore`, `matchRanges`, `matchSegments`, `toLocale` | Done |
| `pageLocale`, `userLocale` | Done, as `sinew.system.locale()`, which fills a `Locale` on Windows and Linux |
| `isComposing`, `isRTL` | Left out. Blood handles both |
| `isTypeaheadKey`, `labelOf` | Left out. Blood sends typed text apart from keys, and an `Item` has its label |

### Selection

| UI SDK | Sinew |
|---|---|
| `createSelection` | Done, with ranges and "select all" |
| `createLasso`, `createCellRange`, `cellRangeMessage`, `cellsToText`, `textToCells` | Done |
| `byCellRange` | Left out, like `byCell` |

### Drag and drop

| UI SDK | Sinew |
|---|---|
| `createReorder`, `createTreeReorder`, `createTransfer`, `bindDragPreview`, `subtreeEnd` | Done. What is dragged is always a copy above the page |
| `bindDrag`, `dragThreshold` | Done, as `Drag` and `DRAG_THRESHOLD`, without `lock`: Blood can't hold the mouse in place |
| `createAutoScroll` | Done, both ways |
| `prefersReducedMotion` | Done, as `Places.reduces_motion`. Windows and Linux say it through `sinew.system` |
| `reorderMessage`, `treeReorderMessage`, `transferMessage` | Done |
| `settleDraft` | Left out. Your state changes in the same step |

### Moving and resizing

| UI SDK | Sinew |
|---|---|
| `createMove`, `createResize`, `createSwipeActions`, `bindHold`, `bindRepeat`, `createArea`, `createSpans`, `stackSpans`, `isSpanFree`, `createPreview` | Done |
| `moveMessage`, `resizeMessage`, `spansMessage` | Done |

### Lists and trees

| UI SDK | Sinew |
|---|---|
| `createListbox` | Done, with filtering. Loading page by page is `LoadMore` |
| `createVirtualizer`, `createStickToBottom` | Done, both in `Virtualizer`, up and down. Blood's own list doesn't go sideways |
| `bindScrollPicker`, `createInlineEdit` | Done, as `ScrollPicker` and `InlineEdit`, up and down and for one line |
| `createAsyncOptions` | Left out. It runs web requests. Your app loads, and sets `LoadMore.status` |
| `createTreeCollection`, `treeDataNodes`, `treeFromPaths`, `visibleTreeRows`, `treeCheckedStates`, `toggleTreeChecked` | Done |

### Motion

| UI SDK | Sinew |
|---|---|
| `animateIn`, `animateOut` | Done, as `Popup.progress` and `Popup.exit` for popups and `Presence` for everything else |
| `bindPanel` | Done, as `Panel` |
| `createVelocityTracker`, `projectDistance`, `rubberBand`, `sectorOf` | Done |
| `solveSpring` | Left out. Blood's `motion.sample` gives the same numbers |
| `hiddenAttrs`, `bindFindable`, `supportsHiddenUntilFound` | Left out. They serve the browser's own page search |

### Popups and layers

| UI SDK | Sinew |
|---|---|
| `position` | Done |
| `createPopup`, `popupState`, `popupTrigger`, `popupContent` | Done for popovers, dialogs, tooltips, hover cards, dropdowns, menus, navigation menus and comboboxes |
| `popupClose`, `popupTitle`, `popupDescription`, `popupArrow`, `popupBackdrop`, `popupSlots` | Done, as methods of `Popup` |
| `popupViewport` | Done, with nothing to call: a dialog taller than the window scrolls by itself |
| `bindLayer`, `bindPersistentLayer`, `isDismissal` | Done, as `layers`, `persistent_layer` and `Reason.is_dismissal` |
| `matchesSheet` | Done, as `matches_sheet` |
| `supportsTopLayer` | Left out. A Blood window draws popups on top by itself |

### Preferences and storage

| UI SDK | Sinew |
|---|---|
| `createPreference` | Done |
| `createColorScheme` | Done. Follows the light or dark setting of Windows and Linux |
| `createPointerKind` | Done, as `System.pointer_kind()`. Not tried on a computer with a touch screen yet |
| `createLocalStorage` | Done. A file in the app's own settings folder |
| `createSessionStorage` | Done. Kept while the app runs |
| `createCookieStorage`, `colorSchemeOf`, `preferencesScript`, `pointerKindOf` | Left out. They are for web servers |

### Canvas

| UI SDK | Sinew |
|---|---|
| `createViewport`, `createConnect`, `connectMessage` | Done, without zooming with two fingers: Blood gives no second finger |

### Platform and phones

| UI SDK | Sinew |
|---|---|
| `announce` | Done, as `Places.announce` |
| `prepareAnnouncements` | Left out. Windows needs no preparing |
| `bindViewport`, `bindAvoidKeyboard` | Left out until phones |

### Changes and history

| UI SDK | Sinew |
|---|---|
| `createChange`, `dispatch` | Done. Every behavior has `propose` and `apply` |
| `sourceOf` | Done for mouse, keyboard and code. Touch and pen wait for Blood |
| `isFocusFromKeyboard` | Done, as `Places.is_focus_from_keyboard` |
| `createCommit`, `createUndoStack` | Done, both in `UndoStack` |
| `createController` | Left out. Your code holds the state and can call its methods |
| `observe`, `createHistory`, `describeEntry`, `stageChanges` | Done, as `observe`, `History`, `describe_entry` and `stage_changes` |
| `elementOf`, `withSource` | Left out. They find web elements and carry a source across `await` |

### Building blocks

`definePrimitive`, `idPart`, `elements`, `openAttrs`, `checkedAttrs`, `css`, `live`, `selects` and `direct` are left out. They connect UI SDK to web elements and web frameworks. [How Sinew works](design.md) says what takes their place.

### Agents

| UI SDK | Sinew |
|---|---|
| `createAgent`, `agentTools` | Done, as `agent_act`, `agent_snapshot`, `agent_query` and `agent_tools` |
| `registerTools` | Left out. It offers the tools to an agent inside the browser |
| The skill for coding agents | Done, as [`skills/sinew`](../skills/sinew/SKILL.md) |

### Values

| UI SDK | Sinew |
|---|---|
| Number, date, color and image helpers | Done. Numbers and dates take a `Locale`, names of colors are English. Blood's own library has the plain steps, like the next day or the days of a month |

### Testing your own app

| UI SDK | Sinew |
|---|---|
| `mount`, `settle` | Done, as `test_window` and `TestWindow.play` |
| `partAttrs`, `partState`, `partPresent` | Done, as `TestWindow.speak` and `TestWindow.rect_of` |
| `checkDirection` | Left out. Draw the page with `layers(.RightToLeft)` and play the arrow keys |
| `checkPattern`, `checkServer`, `setPlatform` | Left out. They check web pages and web servers |

## Components

| UI SDK | Sinew |
|---|---|
| `select` | Done |
| `popover`, `tooltip`, `hover-card`, `dialog`, `alert-dialog` | Done, also inside a frame of the page (`inline`). As a sheet, a popover or a dialog is a `Drawer` with `popup.kind` set. `createConfirm` is left out, it needs `await` |
| `listbox`, `tree`, `timeline`, `waterfall` | Done. The component is called `ListboxRoot`, because `Listbox` is the behavior |
| `tabs`, `accordion`, `collapsible`, `toolbar`, `segmented-control`, `radio`, `rating`, `stepper`, `pagination` | Done |
| `button`, `toggle`, `checkbox`, `switch`, `meter`, `progress`, `avatar`, `label`, `field` | Done, with the groups of toggles and checkboxes |
| `separator` | Left out. Draw a line and call `v.decorative()`: Blood can't tell a screen reader that it is a separator |
| `fieldSet`, `fieldLegend`, `fieldGroup` | Left out. In Blood, `v.describe(ui.DISABLED, "")` on a container disables all that is in it, and `v.describe_label` names it |
| `input`, `number-input`, `password-input`, `otp-input`, `token-input`, `date-input`, `time-input` | Done. A time is `DateInput.for_time` |
| `textarea` | Waits for Blood, which can't edit several lines on the desktop |
| `slider`, `resizable`, `scroll-area` | Done |
| `menu`, `menubar`, `navigation-menu` | Done. As a sheet on small screens: left out until phones |
| `command`, `combobox`, `autocomplete` | Done. As a sheet on small screens: left out until phones |
| `trigger-menu` | Done for fields of one line. Several lines wait for Blood |
| `calendar`, `date-picker` | Done. Dates that can't be picked are listed, not asked from a function. As a sheet on small screens: left out until phones |
| `drawer`, `toast`, `carousel` | Done. `promise` of a toast is `show` with `.Loading`, then `update` or `finish`. What is for phones only is left out |
| `image-cropper` | Done. You draw the grid and the round shape. Pinching waits for touch |
| `color-picker` | Done, without the eye dropper: Blood can't read a color off the screen |
| `file-input` | Done on Windows and Linux: the file window, dropped files (not on Wayland) and pasted files. What is for web forms and phone cameras is left out |
