# Sinew

[UI SDK](https://ui-sdk.dev) for [Blood](https://blood-lang.org): the behavior of dropdowns, dialogs, lists and other controls, for native windows. You draw them, so they look the way you want.

A dropdown is a popup, arrow keys that move through a list, typing to jump to an item, and a selection. Sinew has each of those as its own piece, and also put together as a finished control.

**Status: early.** The dropdown works. [The plan](docs/plan.md) lists everything else in UI SDK and what happens to it. Windows comes first.

## Try it

With Blood 0.0.28:

```sh
cd examples/dropdown
blood build
```

The example shows three dropdowns: a short list, a long list that scrolls, and one where you can choose several items. All its colors, sizes and its fade are in [one file](examples/dropdown/dropdown.blood), to copy and change.

## How it works

[How Sinew works](docs/design.md) explains how you attach a behavior to what you draw, how you refuse a change, and where Sinew differs from UI SDK.

Sinew is checked against the original. A script uses UI SDK in a browser and writes down what happens after every step, and the tests must see Sinew do the same.

## Credit

Sinew is a port of UI SDK by Vercel ([source](https://github.com/vercel-labs/ui)). The idea of building components from shared behaviors is theirs, and so are the rules for how each behavior works. Parts of the code are translated from theirs and changed to work without a browser.

Sinew is an independent project. It is not made or endorsed by Vercel or by the makers of Blood.

## License

[Apache License 2.0](LICENSE), the same as UI SDK. See [NOTICE](NOTICE) for the credits.
