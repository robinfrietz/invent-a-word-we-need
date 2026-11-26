import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Invent a Word We Need: one new English word and its one-line definition.
const LINE =
  "wavert (v.) — to convert a wave at someone who wasn't waving at you into a casual head-scratch.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
writeFileSync(target, LINE, "utf8");
// Verify the output by reading it back: it must be exactly the line we
// intended, and within the competition's 1-140 character limit.
const written = readFileSync(target, "utf8");
if (written !== LINE) {
  throw new Error(`output mismatch: entry.txt differs from expected line`);
}
if (written.length < 1 || written.length > 140) {
  throw new Error(`output length ${written.length} outside 1-140 chars`);
}
// Code-point length: count Unicode code points, not UTF-16 code units,
// so astral characters (e.g. emoji) cannot slip past the 1-140 limit.
const codePoints = [...written].length;
if (codePoints < 1 || codePoints > 140) {
  throw new Error(
    `output code-point length ${codePoints} outside 1-140 code points`,
  );
}
// Content must be more than whitespace alone.
if (written.trim().length === 0) {
  throw new Error(`output is whitespace-only`);
}
// Single-line entry: no line breaks anywhere, including no trailing
// newline at end of file.
if (/[\r\n]/.test(written)) {
  throw new Error(`output must be a single line without line breaks`);
}
// Byte-level verification: re-read as a raw Buffer and compare bytes
// against the UTF-8 encoding of the expected line, so no silent
// encoding or newline mutation can slip past the string check above.
const writtenBytes = readFileSync(target);
const expectedBytes = Buffer.from(LINE, "utf8");
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error(
    `output bytes mismatch: entry.txt bytes differ from expected UTF-8 bytes (${writtenBytes.length} vs ${expectedBytes.length})`,
  );
}
console.log(`wrote ${target} (${LINE.length} chars)`);
