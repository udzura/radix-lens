(() => {
  function parseInteger(text) {
    const literal = text.trim();
    if (literal.length > 129) return null; // 0b and 64 bits with separators

    let digitWidth;
    if (/^0x[0-9a-f]+(?:_[0-9a-f]+)*$/i.test(literal)) {
      digitWidth = 4;
    } else if (/^0b[01]+(?:_[01]+)*$/i.test(literal)) {
      digitWidth = 1;
    } else if (/^[0-9]+(?:_[0-9]+)*$/.test(literal)) {
      digitWidth = 0;
    } else {
      return null;
    }

    const digits = literal.replaceAll("_", "");
    const value = BigInt(digits);
    const binary = value.toString(2);
    // Preserve explicit leading bits, e.g. 0x0021 is two bytes.
    const bits = digitWidth ? (digits.length - 2) * digitWidth : binary.length;
    const width = Math.ceil(bits / 8) * 8;
    if (width > 64) return null;
    return {
      bin: binary.padStart(width, "0"),
      dec: value.toString(),
      hex: "0x" + value.toString(16).toUpperCase().padStart(width / 4, "0"),
    };
  }

  if (typeof module !== "undefined") {
    module.exports = { parseInteger };
  } else {
    globalThis.radixLensParse = parseInteger;
  }
})();
