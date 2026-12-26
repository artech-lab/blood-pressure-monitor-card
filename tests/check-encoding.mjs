// Encoding check for the card source. Run with: node tests/check-encoding.mjs [file...]
// Also exercised by `npm test` (tests/card.test.mjs).
//
// The file must be valid UTF-8 without BOM, with LF line endings, and must not
// contain invisible or ambiguous characters written as real characters:
// bidirectional controls, zero-width characters, C0/C1 controls other than
// \n and \t, or non-standard spaces. Write those as \uXXXX escapes instead.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const hex = (cp) => "U+" + cp.toString(16).toUpperCase().padStart(4, "0");

function forbidden(cp) {
  if (cp === 0xfeff) return "byte order mark";
  if ((cp >= 0x202a && cp <= 0x202e) || (cp >= 0x2066 && cp <= 0x2069) ||
      cp === 0x200e || cp === 0x200f || cp === 0x061c) return "bidirectional control character";
  if ((cp >= 0x200b && cp <= 0x200d) || cp === 0x2060) return "zero-width character";
  if (cp === 0x0d) return "carriage return (CRLF line ending?)";
  if ((cp < 0x20 && cp !== 0x0a && cp !== 0x09) || cp === 0x7f || (cp >= 0x80 && cp <= 0x9f)) {
    return "control character";
  }
  if (cp === 0x00a0 || cp === 0x1680 || (cp >= 0x2000 && cp <= 0x200a) ||
      cp === 0x2028 || cp === 0x2029 || cp === 0x202f || cp === 0x205f || cp === 0x3000) {
    return "non-standard space or line separator";
  }
  return null;
}

/** Returns a list of problems ("line:col U+XXXX reason"); empty when the bytes are fine. */
export function checkEncoding(bytes) {
  const buf = typeof bytes === "string" ? Buffer.from(bytes, "utf8") : Buffer.from(bytes);
  const problems = [];
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) problems.push("1:1 U+FEFF byte order mark at the start of the file");
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(buf);
  } catch (e) {
    return problems.concat(["invalid UTF-8: " + e.message]);
  }
  let line = 1;
  let col = 1;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const why = forbidden(cp);
    if (why && !(cp === 0xfeff && line === 1 && col === 1)) problems.push(line + ":" + col + " " + hex(cp) + " " + why);
    if (cp === 0x0a) { line++; col = 1; } else { col++; }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = process.argv.length > 2 ? process.argv.slice(2) : ["dist/blood-pressure-monitor-card.js"];
  let failed = false;
  for (const f of files) {
    const problems = checkEncoding(readFileSync(f));
    for (const p of problems) console.error(f + ":" + p);
    if (problems.length) failed = true;
    else console.log(f + ": encoding OK");
  }
  process.exit(failed ? 1 : 0);
}
