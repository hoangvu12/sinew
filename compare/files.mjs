import { droppedFiles } from "./ui-sdk/packages/core/src/components/file-input/file-drop"
import { formatFileSize, relativePath } from "./ui-sdk/packages/core/src/foundation/forms/files"

function entryAt(path, paths) {
  const inside = paths.filter((other) => other.startsWith(`${path}/`))
  const names = [...new Set(inside.map((other) => other.slice(path.length + 1).split("/")[0]))]
  const batches = [names.map((name) => entryAt(`${path}/${name}`, paths)), []]
  return {
    fullPath: `/${path}`,
    isFile: !inside.length,
    isDirectory: inside.length > 0,
    file: (resolve) => resolve(new File([], path.split("/").pop())),
    createReader: () => ({ readEntries: (resolve) => resolve(batches.shift()) }),
  }
}

async function dropped(text) {
  const paths = text.split(" ")
  const top = [...new Set(paths.map((path) => path.split("/")[0]))]
  const items = top.map((name) => ({ kind: "file", webkitGetAsEntry: () => entryAt(name, paths) }))
  const files = await droppedFiles({ items, files: top.map((name) => new File([], name)) })
  return files.map(relativePath).join(" ")
}

const drops = ["a.png desktop.ini", "photos/2026/b.png photos/Thumbs.db photos/z.png z.txt"]
const walked = new Map(await Promise.all(drops.map(async (text) => [text, await dropped(text)])))

export default {
  table: {
    size: {
      answer: (bytes) => formatFileSize(Number(bytes), "en-US"),
      rows: [["0"], ["1"], ["999"], ["1536"], ["9960"], ["999499"], ["999500"], ["48200000"], ["5000000000000000"]],
    },
    dropped: {
      answer: (text) => walked.get(text),
      rows: drops.map((text) => [text]),
    },
  },
}
