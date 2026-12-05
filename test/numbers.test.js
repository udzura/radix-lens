const test = require("node:test");
const assert = require("node:assert/strict");
const { parseInteger } = require("../extension/numbers");

test("hex, decimal and binary select the same byte", () => {
  for (const text of ["0x21", " 33 ", "0b00_10_0001", "0X21"]) {
    assert.deepEqual(parseInteger(text), { bin: "00100001", dec: "33", hex: "0x21" });
  }
  assert.equal(parseInteger("0").bin, "00000000");
  assert.equal(parseInteger("0b11111111").hex, "0xFF");
});

test("rounds up to whole bytes and preserves explicit leading bits", () => {
  assert.equal(parseInteger("0x00_21").bin, "0000000000100001");
  assert.equal(parseInteger("0b000000001").hex, "0x0001");
  assert.equal(parseInteger("256").hex, "0x0100");
  assert.equal(parseInteger("65_535").hex, "0xFFFF");
  assert.equal(parseInteger("010").dec, "10");
});

test("converts all 64 bits without rounding", () => {
  const max = "18446744073709551615";
  assert.equal(parseInteger(max).hex, "0xFFFFFFFFFFFFFFFF");
  assert.equal(parseInteger("0b" + Array(64).fill("1").join("_")).dec, max);
  assert.equal(parseInteger("18446744073709551616"), null);
  assert.equal(parseInteger("0x00000000000000000"), null);
});

test("ignores incomplete literals, expressions and arbitrary text", () => {
  for (const text of ["", "0x", "0b2", "0x_FF", "2__1", "7_", "AB", "x33",
    "0x21, 0x11", "0x40..0x7F", "3.5", "-1", "1+2", "1e3", "1".repeat(130)]) {
    assert.equal(parseInteger(text), null, text);
  }
});
