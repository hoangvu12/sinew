import {
  createTreeCollection,
  treeDataNodes,
  treeFromPaths,
  visibleTreeRows,
} from "./ui-sdk/packages/core/src/foundation/lists/tree-collection"
import { toggleTreeChecked, treeCheckedStates } from "./ui-sdk/packages/core/src/foundation/lists/tree-checked"

const words = (text) => text.split(" ").filter(Boolean)
const listed = (list) => list.join(" ") || "-"
const drawn = (items) => items.map((item) => (item.children ? `${item.label}(${drawn(item.children)})` : item.label)).join(" ")
const shapeOf = (paths) => createTreeCollection(treeDataNodes(treeFromPaths(words(paths))))

function node(text) {
  const [key, parent = null] = text.replace("+", "").split("<")
  return { key, parent, branch: text.endsWith("+") }
}

function nodes(given, key) {
  const tree = createTreeCollection(words(given).map(node))
  const { index, size } = tree.position(key)
  const place = `${index} of ${size}, level ${tree.level(key)}, in ${listed(tree.ancestors(key))}`
  return `${tree.size}: ${listed(tree.keys())} / ${place}, holds ${listed(tree.children(key))}, ${tree.isBranch(key) ? "branch" : "leaf"}`
}

function rows(paths, expanded) {
  const shown = visibleTreeRows(treeFromPaths(words(paths)), words(expanded))
  const rows = shown.map(({ item, parent, level, index }) => `${index}:${item.label}:${level}:${parent ?? "-"}:${item.children ? "branch" : "leaf"}`)
  return `${rows.join(" ")} / ${listed(shapeOf(paths).visible(words(expanded)))}`
}

function checks(paths, value, strategy) {
  const tree = shapeOf(paths)
  const state = treeCheckedStates(tree, words(value), strategy)
  return listed(tree.keys().filter(state).map((key) => `${key}${state(key) === true ? "+" : "~"}`))
}

const toggle = (paths, value, key, strategy, refused) =>
  listed(toggleTreeChecked(shapeOf(paths), words(value), key, { strategy, checkable: (node) => !words(refused).includes(node) }))

const files = "a/b/x a/b/y a/z c"

export default {
  table: {
    nodes: {
      answer: nodes,
      rows: [
        ["b<a a c<a d<zz c", "d"],
        ["b<a a c<b d<b", "d"],
        ["b<a a+ e+", "e"],
      ],
    },
    paths: {
      answer: (paths) => drawn(treeFromPaths(words(paths))),
      rows: [["README src/main lib/ src/ui/list src/main src/a"]],
    },
    rows: {
      answer: rows,
      rows: [
        [files, "a/b"],
        [files, "a a/b"],
      ],
    },
    checks: {
      answer: checks,
      rows: [
        [files, "a/b/x a/b/y", "leaf"],
        [files, "a/b", "independent"],
      ],
    },
    toggle: {
      answer: toggle,
      rows: [
        [files, "a/b/x", "a/b", "leaf", ""],
        [files, "a", "a/z", "trunk", ""],
        [files, "a/b/x", "a/b/y", "branch", ""],
        [files, "", "a", "leaf", "a/b"],
        [files, "a", "a", "leaf", "a"],
        [files, "a/b", "c", "independent", ""],
        [files, "a/b c", "a/b", "independent", ""],
      ],
    },
  },
}
