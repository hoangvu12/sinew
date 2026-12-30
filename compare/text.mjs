import { fuzzyScore } from "./ui-sdk/packages/core/src/foundation/text/fuzzy"
import { toLocale } from "./ui-sdk/packages/core/src/foundation/text/locale"
import { matchRanges, matchSegments, setMatchLocale } from "./ui-sdk/packages/core/src/foundation/text/match"

const marked = (text, query, mode) =>
  matchSegments(text, matchRanges(text, query, mode)).map((part) => (part.match ? `[${part.text}]` : part.text)).join("")

function find(query, text, locale) {
  setMatchLocale(locale)
  const modes = ["contains", "startsWith", "fuzzy"].map((mode) => marked(text, query, mode))
  return [...modes, fuzzyScore(text, query).toFixed(3)].join(" / ")
}

export default {
  table: {
    find: {
      answer: find,
      rows: [
        ["edit", "Éditer le fichier", "en"],
        ["ÉD", "éditer", "en"],
        ["push", "Unpushed, push", "en"],
        ["sh", "Git push", "en"],
        ["gp", "Git push", "en"],
        ["git ps", "Git push", "en"],
        ["pg", "Git push", "en"],
        ["sett", "Settings", "en"],
        ["settings", "Settings", "en"],
        [" file ", "  File", "en"],
        ["lodz", "Miasto Łódź dziś", "en"],
        ["и", "й", "en"],
        ["東", "東京 東", "en"],
        ["a", "Ärger", "de"],
        ["ar", "Ärger", "fr"],
        ["y", "Über", "da"],
        ["i", "IĞDIR", "tr"],
      ],
    },
    tag: {
      answer: (tag) => toLocale(tag) ?? "-",
      rows: [["en_US"], ["de_DE.UTF-8@euro"], ["ZH-hant-tw"], ["es-419"], ["english language"]],
    },
  },
}
