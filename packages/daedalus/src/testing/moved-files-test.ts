// A seeded case edits a file by its path, and CI runs the cases of the last release (EE-359), so a change that moves the
// file could never pass: the release knows only the old path. A replace may name the file's new place, in `or`.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Effect, Schema } from "effect";
import { NodeFs } from "../../../kernel/src/ports/fs.ts";
import { Case, type Edit } from "./case.ts";
import { applyEdit } from "./runner.ts";

const edits = Schema.decodeUnknownSync(Case)({
  id: "moved", check: "daedalus:x", source: { _tag: "seed" }, about: "a", expect: "fail", says: "x",
  edits: [{ replace: "old.ts", from: "one", to: "two", or: "new.ts" }],
}).edits ?? [];
const run = (dir: string, edit: Edit) => Effect.runPromise(applyEdit(dir, edit).pipe(Effect.provide(NodeFs)));

/** Applies the edit in a folder that holds the given files, and returns what the named one then holds. */
const after = async (files: Readonly<Record<string, string>>, read: string): Promise<string> => {
  const dir = mkdtempSync(join(tmpdir(), "daedalus-moved-"));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
    for (const e of edits) await run(dir, e);
    return readFileSync(join(dir, read), "utf8");
  } finally { rmSync(dir, { recursive: true, force: true }); }
};

test("a case whose file moved edits it at its new place, and one whose file has not moved edits it where it is", async () => {
  assert.equal(await after({ "new.ts": "one" }, "new.ts"), "two");
  assert.equal(await after({ "old.ts": "one", "new.ts": "one" }, "old.ts"), "two");
  assert.equal(await after({ "old.ts": "one", "new.ts": "one" }, "new.ts"), "one");
});

test("a case whose file is at neither place cannot run, and says both", async () => {
  await assert.rejects(after({}, "old.ts"), /cannot read old\.ts or new\.ts/);
});

test("a file that is there without the text cannot run, so a stale case is never hidden by its other place", async () => {
  assert.equal(edits.every((e) => "or" in e), true);
  await assert.rejects(after({ "old.ts": "changed", "new.ts": "one" }, "old.ts"), /old\.ts does not hold/);
});

test("every shipped case that names a new place applies there, with the text its file holds today", async () => {
  const root = new URL("../../../../", import.meta.url).pathname, folder = join(root, "packages/daedalus/corpus/cases");
  const cases = readdirSync(folder).flatMap((f) => Schema.decodeUnknownSync(Schema.Array(Case))(JSON.parse(readFileSync(join(folder, f), "utf8"))));
  const moving = cases.map((c) => (c.edits ?? []).filter((e) => "or" in e)).filter((es) => es.length);
  assert.equal(moving.length, 3);
  for (const es of moving) {
    const dir = mkdtempSync(join(tmpdir(), "daedalus-moved-"));
    try {
      for (const e of es) {
        if (!("replace" in e) || e.or === undefined || existsSync(join(dir, e.or))) continue;
        mkdirSync(dirname(join(dir, e.or)), { recursive: true });
        writeFileSync(join(dir, e.or), readFileSync(join(root, existsSync(join(root, e.replace)) ? e.replace : e.or), "utf8"));
      }
      for (const e of es) await run(dir, e);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});
