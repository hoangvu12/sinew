import { style } from "./watched.mjs"

const cases = [
  ["every kind of control", { focus: true }, ["press name", "act Sound > Wifi|setChecked|true; Volume|setValue|80; region|setValue|asia; Plan|setValue|Team; Name|setValue|Bo Li; Save|press", "wait 800"]],
  ["by a ref or a kind", { focus: true }, ["press name", "act c4|setValue|; slider|setValue|0", "wait 800"]],
  ["what is already so", {}, ["act Volume|expect|50; Volume|setValue|50; Sound > Wifi|expect|false; Plan|setValue|Free", "wait 500", "act Region|expect|asia", "wait 300"]],
  ["a name that fits nothing or two", {}, ["act Wifi|setChecked|true", "wait 300", "act Nothing|press", "wait 300", "act Kitchen > Wifi|setChecked|true", "wait 300"]],
  ["a value that doesn't fit", {}, ["act Volume|setValue|200", "wait 300", "act Volume|setValue|42", "wait 300", "act Region|setValue|Mars", "wait 300", "act Sound > Wifi|setChecked|7", "wait 300", "act Save|setValue|7", "wait 300", "act Volume|setValue|loud", "wait 300"]],
  ["a change the app refuses", { keeps: true }, ["act Region|setValue|Asia; Sound > Wifi|setChecked|true; Save|press", "wait 2500"]],
  ["the app is asked", { asks: true }, ["act Region|setValue|Asia; Save|press", "wait 200", "answer yes", "wait 200", "answer yes", "wait 500", "answer no", "wait 300", "act Save|press", "wait 1500"]],
  ["what needs a person", { marks: true }, ["act Name|setValue|Cy; Save|press", "wait 500", "act Alerts > Wifi|setChecked|true", "wait 300"]],
  ["what an open list covers", {}, ["press region", "act Save|press", "wait 500", "act Region|setValue|America", "wait 500"]],
].map(([name, settings, steps]) => [name, { ...settings, animated: true }, steps])

export default { cases, style: `${style}\n[data-part=alerts] { position: absolute; left: 100px; top: 220px; } [data-part=mail] { width: 60px; height: 24px; padding: 0; border: 0; } [data-part=save] { position: absolute; left: 20px; top: 220px; width: 60px; height: 24px; padding: 0; border: 0; }` }
