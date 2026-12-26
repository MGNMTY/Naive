// Breaks each rule of check-adopted.ts on an in-memory docs/master and catalog (EE-356, EE-357).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { MemoryFs } from "../../core/effect/fs.ts";
import { CATALOG, checkAdopted, MASTER, refused, type Catalogued, type Mention } from "./check-adopted.ts";

const record = (id: string, status: Catalogued["status"], name: string, identifier?: string): Catalogued =>
  ({ id, name, status, ...(identifier ? { identifier } : {}) });
const QUALITY = (status: Catalogued["status"]) => record("iso-iec-25010", status, "Product quality model", "ISO/IEC 25010:2023");
const SEMVER = record("semver", "adopted", "Semantic Versioning", "SemVer 2.0.0");

/** The mentions in a tree of one view's README and the given records. */
const run = (view: string, records: readonly Catalogued[], more: Record<string, string> = {}): Promise<Mention[]> => {
  const files: Record<string, string> = { [`/r/${MASTER}/B9-x/README.md`]: view, ...more };
  for (const r of records) files[`/r/${CATALOG}/${r.id}.json`] = JSON.stringify(r);
  return Effect.runPromise(Effect.provide(checkAdopted("/r"), MemoryFs(files)));
};
const refusals = (mentions: readonly Mention[]): string[] => mentions.flatMap((m) => refused(m) ?? []);

test("a standard the design adopts with no catalog record fails (A1), with its file and line", async () => {
  const mentions = await run("# B9\n\nQuality follows ISO/IEC 25010:2023 (adopted).\n", [SEMVER]);
  assert.equal(mentions.length, 1);
  assert.deepEqual([mentions[0]!.file, mentions[0]!.line, mentions[0]!.record], [`${MASTER}/B9-x/README.md`, 3, null]);
  assert.match(refusals(mentions).join("\n"), /^A1 .*ISO\/IEC 25010:2023/);
});

test("every standard-shaped name is seen: ISO, IEC and IEEE numbers, WCAG, OWASP and RFC", async () => {
  const view = "We adopt WCAG 2.2, OWASP ASVS, RFC 5545, ISO 9001 and IEEE 1320.1-1998.\n";
  const named = (await run(view, [])).map((m) => m.named);
  assert.deepEqual(named, ["WCAG 2.2", "OWASP ASVS", "RFC 5545", "ISO 9001", "IEEE 1320.1-1998"]);
  assert.equal(refusals(await run(view, [])).length, 5);
});

test("a record that is there but only considered fails (A2)", async () => {
  const mentions = await run("Quality: ISO/IEC 25010 is adopted.\n", [QUALITY("considered")]);
  assert.equal(mentions.length, 1);
  assert.equal(mentions[0]!.record?.id, "iso-iec-25010");
  assert.match(refusals(mentions).join("\n"), /^A2 .*iso-iec-25010.*considered/);
});

test("an adopted record passes, matched by its identifier with or without the year, its name, its id or a short form", async () => {
  const records = [QUALITY("adopted"), SEMVER];
  for (const view of [
    "ISO/IEC 25010:2023 is adopted.", "ISO/IEC 25010 is adopted.", "The Product quality model is adopted.",
    "We adopt iso-iec-25010.", "SemVer (adopted).", "Semantic Versioning (adopted).",
  ]) {
    const mentions = await run(`${view}\n`, records);
    assert.equal(mentions.length, 1, view);
    assert.deepEqual(refusals(mentions), [], view);
  }
});

test("a line with no adopt word is never read, nor is a sentence that only says not adopted", async () => {
  assert.deepEqual(await run("Quality follows ISO/IEC 25010 and WCAG 2.2; it maps onto RFC 5545.\n", []), []);
  assert.deepEqual(await run("Considered, not adopted: OWASP ASVS.\n", []), []);
  const both = await run("Semantic Versioning (adopted). Considered, not adopted: OWASP ASVS.\n", [SEMVER]);
  assert.deepEqual(both.map((m) => m.named), ["Semantic Versioning"]);
});

test("every Markdown file under docs/master is read, nested ones too, and nothing else", async () => {
  const more = {
    [`/r/${MASTER}/models/x/README.md`]: "x\nThe model adopts RFC 7953.\n",
    [`/r/${MASTER}/builds/x.json`]: "{\"says\": \"we adopt RFC 9073\"}",
    "/r/docs/other/README.md": "We adopt RFC 6638.\n",
  };
  const mentions = await run("nothing here\n", [], more);
  assert.deepEqual(mentions.map((m) => [m.file, m.line, m.named]), [[`${MASTER}/models/x/README.md`, 2, "RFC 7953"]]);
});

test("a catalog record that does not parse stops the check, never a pass", async () => {
  const exit = await Effect.runPromise(Effect.exit(Effect.provide(checkAdopted("/r"), MemoryFs({
    [`/r/${MASTER}/B9-x/README.md`]: "We adopt RFC 5545.\n", [`/r/${CATALOG}/broken.json`]: "{ not json",
  }))));
  assert.equal(exit._tag, "Failure");
});

test("the standards Naive's layers are written in are seen by their short names, before and after they are recorded (EE-550)", async () => {
  const view = "The order adopts BPMN. We adopt DMN for decisions. SHACL is adopted for records.\n";
  assert.deepEqual(refusals(await run(view, [])).map((r) => r.slice(0, 2)), ["A1", "A1", "A1"]);
  const records = [
    record("bpmn", "adopted", "Business Process Model and Notation"), record("dmn", "adopted", "Decision Model and Notation"),
    record("shacl", "adopted", "Shapes Constraint Language"),
  ];
  const mentions = await run(view, records);
  assert.deepEqual(mentions.map((m) => m.record?.id), ["bpmn", "dmn", "shacl"]);
  assert.deepEqual(refusals(mentions), []);
});
