---
name: sinew
description: Builds native windows in Blood with Sinew, the port of UI SDK, which has dropdowns, dialogs, menus, forms, date pickers, toasts, drag and drop, command palettes and 40 more. Covers choosing and drawing its components, building one it lacks (like a seat picker or a color palette) from its behaviors, making a window usable by an AI agent, and testing one by keyboard and mouse. Use whenever a `package.blood` depends on `sinew`, the user mentions Sinew, or a Blood app needs a window with controls in it.
---

# Build windows with Sinew

Sinew has the behavior of controls: keyboard, focus, selection, popups, dragging, and what a screen reader and an agent hear. **You draw every part yourself** with Blood's `ui`, then attach the behavior to what you drew. It has no colors, sizes or default look.

Writing Blood itself is the `blood` skill's job (`skills/blood` in Blood's repository). Load it too: Blood is young, and code from memory rarely compiles.

## Read first

1. **[starter/](starter/)**, a whole app with tests: a form, a dropdown in a file of its own, a list, an alert dialog, messages with Undo, and a component of its own. Start your app as a copy of it. Every pattern this skill names is in there and compiles.
2. **The signatures and their docs**, from your app's folder: `blood map --sig 'sinew.Select*'` lists them, `blood show --docs sinew.Select.content` explains one.
3. **The example of each component you use.** The table in [build-window.md](references/build-window.md) names it, and `examples/gallery/pages.blood` says in one line what each component is for. The fetched package leaves the examples out, so read them in a clone: `git clone --depth 1 https://github.com/hoangvu12/sinew <temp folder>`, with `--branch <tag>` for the version in your `package.lock`.

`docs/design.md` in the clone tells how Sinew works and lists what isn't solved yet. `blood pkg info sinew` prints where the package lies. Sinew's own source and tests are the last resort: say in your report what sent you there.

## Set up

In `package.blood`, with the newest tag of the repository:

```blood
deps: [
    Dep { name: "sinew", source: .Git { url: "https://github.com/hoangvu12/sinew", tag: "<tag>", path: "sinew" }, allow_ffi: true, caps: [.Env, .Fs] }
    Dep { name: "motion", source: .Blood }
    Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
]
grants: [
    Grant { via: ["sinew", "ui.app"], source: .Blood, allow_ffi: true }
]
```

While the repository has no tag, `branch: "main"` takes its place. Then `blood pkg lock`. The two `caps` are for settings that Sinew saves and files that a person picks; `blood check` refuses Sinew without them. Keep the starter's `ffi` block: it stops Windows from opening a console behind your window.

`sinew.windows` (light or dark, the person's language, files) is a second package of the same repository. An app that needs it adds a dep and a grant, with the same tag:

```blood
Dep { name: "sinew.windows", source: .Git { url: "https://github.com/hoangvu12/sinew", tag: "<tag>", path: "windows" }, allow_ffi: true, caps: [.Env, .Fs] }
Grant { via: ["sinew.windows", "ui.desktop"], source: .Git { url: "https://github.com/anomalyco/blood.git", path: "pkg/ui/desktop" }, allow_ffi: true }
```

An app that opens the file window uses `ui.desktop` itself. It takes the `ui.desktop` line of Sinew's `examples/package.blood` as a dep, in place of that grant.

## Pick your path

1. **A window made of Sinew's components**: [references/build-window.md](references/build-window.md).
2. **A component Sinew lacks**: [references/create-component.md](references/create-component.md). Most windows need path 1 only; take this one for the single part that is missing.

Both end with:

3. **An agent can use it**: [references/agent-ready.md](references/agent-ready.md).
4. **Tests**: [references/testing.md](references/testing.md).

When it doesn't compile or behaves oddly, look the symptom up in [references/traps.md](references/traps.md) before you debug.

## Rules for every path

- **Look in the table before you write a control.** A `v.on_click` that toggles a flag, opens a box or picks a row is almost always a component you would be rewriting without its keys, its focus and its name.
- **One loop for every control.** It is a value in your state, one `Msg` case carries its events, `draw` attaches it, `on` hands the event back to it. Several controls of one kind share a case with a key in it: `Picked { field: str, event: sinew.Select.Event }`.
- **Draw a part, then attach.** Everything that takes `mut v` and no body (`trigger`, `close`, `v.on_click`, `v.describe_label`) acts on the part drawn just before it.
- **`sinew.layers` is the root.** The page is its first child, and every popup, dialog and toast stack comes after it as a direct child, never inside the page. The one exception is a popover or a dialog with `inline` set.
- **Name every control** that shows no words of its own: `v.describe_label("Close")`, or `Field.control` for a field. A button in a row names its row: "Remove Emma".
- **Key rows by the item's id**, never by their place in the list.
- **Show focus.** Every part that takes focus has a style with `focus_for: v.scope_id().child(key)`.
- **Check color.** Text needs 4.5:1 against what is behind it; edges of controls and filled states need 3:1. `sinew.contrast_ratio` computes it from two colors that `sinew.parse_color("#ededef")` reads.
- **No comments that say what the code does.**

## When you're done

1. `blood check`, `blood lint` and `blood test` pass. Every app gets tests, at least the agent test of [agent-ready.md](references/agent-ready.md).
2. **Look at the window.** Build it, open it, use each control with the mouse and again with the keyboard alone, and look at a picture of every state: empty, full, an error, each popup open, the longest text, the smallest window size. Tests see neither overlaps nor cut words.
3. Report each command you ran with its result, what you couldn't check, and what these pages or the `///` got wrong or left out.

## When Sinew has a bug

A component does something else than its `///` says, or an error comes from inside `sinew`. Work around it so the task still ends, then offer once:

> This looks like a bug in Sinew: <one sentence>. Want me to report it? I'll show you the issue before I file it.

Post nothing without a yes. [references/report-a-bug.md](references/report-a-bug.md) has the steps.
