// A seeded case edits the text of an element, and CI runs the cases of the last release (EE-359). A case that holds an
// element's whole list of records word for word stops every change that adds a record to that list or takes one away.
//   node packages/daedalus/src/testing/changed-lists-test.ts
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Effect, Schema } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { Case } from "./case.ts";
import { applyEdit } from "./runner.ts";

const root = new URL("../../../../", import.meta.url).pathname;
const cases = Schema.decodeUnknownSync(Schema.Array(Case))(JSON.parse(readFileSync(join(root, "packages/daedalus/corpus/cases/seed-requirement-cycle.json"), "utf8")));
const edits = cases.flatMap((c) => c.edits ?? []).flatMap((e) => "replace" in e && e.or !== undefined ? [{ ...e, at: e.or }] : []);

/** The element's text once each edit of the case is applied to it, after `change` was made to the text the repository holds. */
const applied = async (change: (text: string) => string): Promise<ReadonlyMap<string, string>> => {
  const dir = mkdtempSync(join(tmpdir(), "daedalus-lists-"));
  try {
    const files = [...new Set(edits.map((e) => e.at))];
    for (const f of files) {
      mkdirSync(dirname(join(dir, f)), { recursive: true });
      writeFileSync(join(dir, f), change(readFileSync(join(root, f), "utf8")));
    }
    for (const e of edits) await Effect.runPromise(applyEdit(dir, e).pipe(Effect.provide(NodeFs)));
    return new Map(files.map((f) => [f, readFileSync(join(dir, f), "utf8")]));
  } finally { rmSync(dir, { recursive: true, force: true }); }
};
const LIST = /^( {2}(?:inputs|outputs): proposed\(\[\n)( {4}\{ record: [^\n]*\n)/gm;
/** Every edit left its own list in the element, in front of the one that was there. */
const holds = (texts: ReadonlyMap<string, string>): void => {
  for (const e of edits) assert.ok(texts.get(e.at)?.includes(e.to), `${e.at} does not hold what the case put there`);
};

test("the case of a requirement cycle edits two lists of each of two elements", () => {
  assert.equal(edits.length, 4);
  for (const e of edits) assert.equal([...readFileSync(join(root, e.at), "utf8").matchAll(LIST)].length, 2, e.at);
});

test("the case applies when each list gains a record", async () => {
  holds(await applied((t) => t.replace(LIST, `$1    { record: AnotherRecord, place: "inside" },\n$2`)));
});

test("the case applies when each list loses its first record", async () => {
  holds(await applied((t) => t.replace(LIST, "$1")));
});
