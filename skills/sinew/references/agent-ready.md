# Make a window usable by an agent

An agent uses a window through what its controls tell a screen reader. Sinew's own components tell it already, so most of this is names.

## Check

- **Every control has a name, and it says what it is for.** `sinew.agent_snapshot()` in a test lists them (below). An empty label, or two alike in one section, is a fault: name the row ("Remove Emma") or the part around them (`v.describe_label` on the group).
- **A choice of your own** has a named group and items with `ui.SELECTABLE`. See [create-component.md](create-component.md).
- **What can't be used says so** with `ui.DISABLED`, not only with a paler color. A button keeps its `v.on_click` while it is disabled, and `on` ignores it: without one, neither a screen reader nor an agent knows it is a button.
- **What costs or destroys something** gets a mark after its button is drawn, so a person agrees first:
  `sinew.agent_mark(v, sinew.AgentMark { confirm: "Deletes all 12 books" })`
- **What an agent must not read** gets `secret: true`: it learns that the field is filled in, not with what. `PasswordInput` has it. `hidden: true` leaves a part out.

## Prove it with a test

The last test in [starter/starter_tests.blood](../starter/starter_tests.blood) is the pattern: `sinew.observe()` first, then compare the labels of `agent_snapshot()`, then do the window's main task with `agent_act` and look at the state.

- `ref` is a label ("Title"), a label in a section ("Email > Digest"), or the `ref` of a snapshot.
- `action` is `press`, `setValue`, `setChecked`, `setOpen` or `expect`. A control's `actions` in the snapshot say which it takes.
- `setValue` on a choice takes the labels that should be chosen in the end: `args: ["Red", "Blue"]`, or `[""]` for none. Sinew presses the items that differ, first those that go.
- An agent's steps take time, as a person's do: put `.Wait { time: std.time.seconds(2) }` before the asserts.
- When a step is refused, `sinew.take_events()` holds an `Acted` whose `result.error` says why. Assert on it, as the starter does.

## Give your app an agent

Only when the app should have one built in. `examples/watching` does all of it:

- `sinew.agent_tools()` are the tools to describe to a model, `sinew.agent_call(name, input)` runs what it asks for.
- `sinew.run_watched` in place of `run` sends your app a `WindowEvent`: `Changed`, `Asked` and `Acted`. Calling a model is your app's part.
- `sinew.ask_before_agents()` has each step wait for `sinew.answer_agent(...)`. Without it every step runs, except on a marked part: that one is refused, and the agent told to ask the person.
- `History` steps through all changes, and `undo_source(.Agent)` takes back only the agent's.
