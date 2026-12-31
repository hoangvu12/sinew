const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { right: 0; bottom: 0; }
  [data-part=root] { position: absolute; left: 40px; top: 100px; width: 400px; height: 32px; display: flex; }
  [data-part=root] input { width: 40px; height: 32px; padding: 0; border: 0; }
  [data-part=root] span { width: 10px; }
`

export default {
  style,
  cases: [
    ["typing a date", {}, ["press root", "type /", "type 12", "type /", "type 3", "type /", "key Backspace", "type 9", "type 202", "press before"]],
    ["a day its month doesn't have", { value: "2024-01-31" }, ["press month", "type 2", "key ArrowRight", "type 9", "key ArrowRight", "type 2023"]],
    ["the arrows", { value: "2026-12-31" }, ["press month", "key ArrowUp", "key ArrowDown", "key PageDown", "key Tab", "key Home", "key ArrowDown", "key PageUp", "key ArrowRight", "key PageUp", "key ArrowLeft", "key End"]],
    ["the arrows in an empty one", { granularity: "minute" }, ["press month", "key ArrowUp", "key ArrowRight", "key ArrowUp", "key ArrowRight", "key ArrowUp", "key ArrowRight", "key ArrowUp", "key PageUp", "key ArrowRight", "key ArrowDown", "key PageDown", "key ArrowRight", "key ArrowDown", "key PageUp"]],
    ["deleting", { value: "2026-10-16" }, ["press year", "type 19", "key Backspace", "key Backspace", "key Backspace", "key Delete", "type 1", "key Enter"]],
    ["pasting", {}, ["press day", "paste 16 Oct 2026", "paste hello", "paste 2025-01-02T10:30"]],
    ["day first, a day clock", { uk: true, value: "2026-10-16T21:05", granularity: "second" }, ["press day", "type 35", "press hour", "type 7", "type :", "type 61"]],
    ["in Arabic", { locale: "ar-EG", granularity: "minute" }, ["press day", "type 16022026", "type 905", "type م", "press day", "paste ١٦ أكتوبر"]],
    ["a time", { time: true }, ["press hour", "type 1", "type :", "type 5", "type  ", "type p", "press hour", "type a", "paste 7:05 pm", "paste 13:05 am"]],
    ["outside its bounds", { value: "2026-10-16", min: "2026-10-10", max: "2026-10-20", taken: "2026-10-18" }, ["press day", "type 09", "press day", "type 18", "press day", "type 21", "press day", "type 20"]],
    ["read-only", { value: "2026-10-16", readOnly: true }, ["press day", "type 1", "key ArrowUp", "key ArrowRight"]],
    ["disabled", { value: "2026-10-16", disabled: true }, ["press day"]],
    ["a refused date", { value: "2026-10-16", refuse: "2026-10-17" }, ["press day", "key ArrowUp"]],
    ["a press between the parts", { value: "2026-10-16" }, ["press 87,116", "press 400,116"]],
  ],
}
