// Tests the one reader and writer of a text record: a header between two --- lines, then the words. What is written
// reads back the same, every example page survives the trip, and a header line the reader cannot place is reported.
//
//   node packages/naive/src/records/text-record-test.ts

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { decodeText, encodeText, frontmatter } from "./text-record.ts";
import type { TextRecord } from "./text-record.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => {
  try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); }
};
const trip = (r: TextRecord) => decodeText(encodeText(r), r.id);

const examples = new URL("./examples/", import.meta.url).pathname;
const pages = readdirSync(examples, { recursive: true }).map(String).filter((f) => /marketing\/content\/.*\.mdx$/.test(f));

test("every example page reads, writes and reads back the same, and is written byte for byte as it stands", () => {
  assert.ok(pages.length > 0, "there are example pages");
  for (const f of pages) {
    const text = readFileSync(join(examples, f), "utf8"), first = decodeText(text, f);
    assert.deepEqual(first.problems, [], f);
    assert.deepEqual(trip(first.record), first, f);
    assert.equal(encodeText(first.record), text, f);
  }
});

const HARD = ["", " ", " spaced ", "true", "false", "null", "[a, b]", "- a", "# not a comment", "a # b", "key: value", "ends:", "\"quoted\"", "says \"hi\"", "it's", "'one'",
  "a, b", "two\nlines", "tab\there", "back\\slash", "---", "strategy/problem.json#statement", "2026-11-20T15:00:00Z", "é, 日本", "{x}", "*a", "&a", "\r"];

test("any string survives as a field, in a list and as the body", () => {
  for (const s of HARD) {
    const r: TextRecord = { id: "home/what", variant_of: s, sources: [s, "plain", s], publish: false, body: s };
    assert.deepEqual(trip(r), { record: r, problems: [] }, JSON.stringify(s));
  }
});

test("a body keeps its own blank lines and its own --- lines", () => {
  for (const body of ["", "\n", "\n\na\n\n", "a\n---\nb: c\n---\n", "no newline at the end"]) assert.equal(trip({ id: "a", publish: true, body }).record.body, body, JSON.stringify(body));
});

test("an empty list and a list of one stay lists; a field with no value is left out", () => {
  assert.deepEqual(trip({ id: "a", sources: [], channel: ["site"], message: undefined, body: "x" }).record, { id: "a", sources: [], channel: ["site"], body: "x" });
});

test("lists read in either form, and a comma inside quotes does not split an item", () => {
  assert.deepEqual(frontmatter("---\na: [x, \"y, z\", 'w']\nb:\n  - x\n  - \"y, z\"\n---\n").meta, { a: ["x", "y, z", "w"], b: ["x", "y, z"] });
});

test("a header with line endings from Windows reads the same", () => {
  assert.deepEqual(decodeText("---\r\npublish: true\r\nvariant_of: a\r\n---\r\n\r\nHi\r\n", "p").record, { id: "p", publish: true, variant_of: "a", body: "Hi" });
});

test("text with no header has no fields, and says so", () => {
  const d = decodeText("no header at all\n", "home/how");
  assert.deepEqual(d.record, { id: "home/how", body: "no header at all" });
  assert.deepEqual(d.problems, ["the text has no header: it starts with --- on a line of its own, then one field a line, then ---"]);
});

test("a header line that cannot be placed is a problem and never dropped in silence", () => {
  const d = decodeText("---\nvariant_of: a\n# a note\nvariant_of: b\n  nested: x\nid: other\nbody: x\n\n---\n\nHi\n", "p");
  assert.equal(d.record.variant_of, "a");
  assert.equal(d.record.id, "p");
  assert.equal(d.record.body, "Hi");
  assert.deepEqual(d.problems, [
    "header line 2 is not a field: # a note",
    "header line 3 gives variant_of a second time",
    "header line 4 is not a field:   nested: x",
    "header line 5 gives id, which the file's path gives",
    "header line 6 gives body, which is the text below the header",
  ]);
});

test("publish reads as true or false whether or not it is quoted", () => {
  assert.equal(frontmatter("---\npublish: \"true\"\n---\n").meta.publish, true);
  assert.equal(frontmatter("---\npublish: false\n---\n").meta.publish, false);
});

test("the header's reader gives the body as it stands, so a line number in it can be found in the file", () => {
  const text = "---\na: b\n---\n\nHi\n";
  assert.equal(frontmatter(text).body, "\nHi\n");
  assert.equal(frontmatter("just words").body, "just words");
});

const failed = results.filter(([, ok]) => !ok);
for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (failed.length) { console.log(`\n${failed.length} failing`); process.exit(1); }
console.log("\nall passing");
