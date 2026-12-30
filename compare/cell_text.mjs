import { cellsToText, textToCells } from "@ui-sdk/core"

const signs = { "\t": "→", "\n": "↓", "\r": "←" }
const shown = (text) => text.replace(/[\t\n\r]/g, (sign) => signs[sign])
const real = (text) => text.replace(/[→↓←]/g, (sign) => Object.keys(signs).find((held) => signs[held] === sign))

const table = {
  write: { answer: (cells) => shown(cellsToText(cells.split("/").map((row) => row.split(",").map(real)))), rows: [['5" pipe,x→y'], ["one↓two,←"]] },
  read: { answer: (text) => textToCells(real(text)).map((row) => row.map(shown).join(",")).join("/"), rows: [['"5"" pipe"→5" pipe'], ['"one↓two"→x←↓é→←y↓']] },
}

export default { table }
