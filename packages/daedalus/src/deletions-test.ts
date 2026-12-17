// The deletions check (D11, EE-361): the acceptance tests of build record five-step-deletions.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../../naive/src/core/effect/fs.ts";
import { ProcessFake } from "../../naive/src/core/effect/process.ts";
import { checkDeletions, compare, lowerList, undone, type Entry, type Pending } from "./deletions.ts";

const entry: Entry = { id: "e1", lines: [
  { paths: "beta/**", verdict: "delete" },
  { paths: "schema/**", verdict: "delete" },
  { paths: "frameworks/**", verdict: "merge" },
] };
const files = ["beta/capabilities.json", "frameworks/a.ts", "README.md", "old/x.ts"];
const list = (pending: Record<string, string[]>): Pending => ({ says: "", pending });

test("a delete line that still matches a file is undone, with the files; a done or non-delete line is not", () => {
  assert.deepEqual(undone([entry], files), [{ entry: "e1", paths: "beta/**", files: ["beta/capabilities.json"] }]);
});

test("an undone line the list does not name fails, naming the entry, the glob and a file", () => {
  const errors = compare(undone([entry], files), list({}));
  assert.equal(errors.length, 1);
  assert.match(errors[0]!, /e1/);
  assert.match(errors[0]!, /beta\/\*\*/);
  assert.match(errors[0]!, /beta\/capabilities\.json/);
  assert.deepEqual(compare(undone([entry], files), list({ e1: ["beta/**"] })), []);
});

test("a listed line that is done is stale and fails, so the list only shrinks; --fix removes it and never adds", () => {
  const done = files.filter((f) => !f.startsWith("beta/"));
  const errors = compare(undone([entry], done), list({ e1: ["beta/**"] }));
  assert.equal(errors.length, 1);
  assert.match(errors[0]!, /no longer matches/);
  assert.deepEqual(lowerList(undone([entry], done), list({ e1: ["beta/**"], e2: ["x/**"] })).pending, {});
  assert.deepEqual(lowerList(undone([entry], files), list({})).pending, {});
});

test("the check reads the entries a build record cites and git's file list at the root it is given; an entry no build cites is a plan and is not read", async () => {
  const fsLayer = MemoryFs({
    "/r/docs/master/five-step/e1.json": JSON.stringify({ ...entry, date: "2026-12-17", about: "x" }),
    "/r/docs/master/five-step/e2.json": JSON.stringify({ id: "e2", date: "2026-12-17", lines: [{ paths: "old/**", verdict: "delete", why: "x" }] }),
    "/r/docs/master/builds/b1.json": JSON.stringify({ id: "b1", realizes: ["D11"], five_step: "e1", decisions: [] }),
    "/r/packages/daedalus/src/deletions.json": JSON.stringify(list({})),
  });
  const git = ProcessFake((spec) => spec.command === "git" && spec.cwd === "/r" ? { status: 0, stdout: files.join("\n") + "\n", stderr: "" } : { cannotRun: "unexpected" });
  const r = await Effect.runPromise(Effect.provide(checkDeletions("/r"), Layer.merge(fsLayer, git)));
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0]!, /beta/);
});
