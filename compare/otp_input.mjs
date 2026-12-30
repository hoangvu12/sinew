const style = `
  button { position: absolute; padding: 0; border: 0; width: 20px; height: 20px; }
  [data-part=before] { left: 0; top: 0; }
  [data-part=after] { right: 0; bottom: 0; }
  [data-part=code] { position: absolute !important; left: 40px; top: 100px; width: 240px; height: 40px; }
  [data-slot=otp-input-group] { display: flex; }
  [data-slot=otp-input-slot] { width: 40px; height: 40px; }
`

export default {
  style,
  cases: [
    ["typing a code", {}, ["press slot3", "type 12a3", "key Backspace", "type 3456", "type 7", "press before"]],
    ["changing one character", { value: "123456" }, ["key Tab", "key Tab", "key ArrowLeft", "type 9", "key Home", "key ArrowRight", "key Backspace", "type 8", "press slot4", "key Delete", "key ArrowRight", "key ArrowLeft", "key End"]],
    ["a pasted code", { value: "12" }, ["press slot0", "paste 98-7", "paste 123 456", "paste Your code is 111111", "key Control+z"]],
    ["the whole code at once", { value: "123" }, ["press slot1", "key Control+a", "type 7"]],
    ["letters and digits", { length: 4, pattern: "alphanumeric" }, ["press slot0", "type a_1", "paste ٤b"]],
    ["from the right", { value: "123", rtl: true }, ["key Tab", "key Tab", "key ArrowRight", "key ArrowLeft"]],
    ["read-only", { value: "123", readOnly: true }, ["press slot1", "paste 45", "key Backspace"]],
    ["disabled", { value: "123", disabled: true }, ["press slot1"]],
    ["a refused code", { value: "12", refuse: "129" }, ["press slot2", "type 9"]],
  ],
}
