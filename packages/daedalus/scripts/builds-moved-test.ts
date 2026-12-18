// A build record that only moves between the two build folders is the same build (D11, EE-361): the preflight reads
// this change's builds by id, not by path, so moving a record from docs/master/builds/ to
// docs/master/daedalus/builds/ does not put that build's gates 4 to 6 on this change. The second acceptance test of
// build record zones-split-builds, beside packages/daedalus/src/builds-test.ts.
//
//   node packages/daedalus/scripts/builds-moved-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { ProcessFake } from "../../../packages/naive/src/core/effect/process.ts";
import { BUILDS, DAEDALUS_BUILDS } from "../src/builds.ts";
import { preflight } from "./preflight.ts";

const moved = JSON.stringify({ id: "moved", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] });
const fresh = JSON.stringify({ id: "fresh", realizes: ["D11"], five_step: "e1", decisions: ["EE-339"] });
const entry = JSON.stringify({ id: "e1", date: "2026-12-17", lines: [{ paths: "packages/daedalus/src/**", verdict: "keep", why: "the build kit" }] });

/** A repository where the change moves `moved` into the build method's folder, adds `fresh` there and edits one file. */
const repo = (files: Record<string, string>, changed: readonly string[]) => ProcessFake(({ args = [] }) => {
  const ok = (stdout: string) => ({ status: 0, stdout, stderr: "" });
  if (args[0] === "diff") return ok(`${changed.join("\n")}\n`);
  if (args[0] === "ls-tree") return ok("docs/master/D11-build-readiness\ndocs/master/README.md\n");
  const text = files[args[1] ?? ""];
  return text === undefined ? { status: 128, stdout: "", stderr: "not found" } : ok(text);
});

const base = {
  "base:docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |",
  "base:docs/master/five-step/e1.json": entry,
  "base:docs/decisions/EE-339.json": JSON.stringify({ status: "in-force" }),
  "base:docs/master/no-spec-builds.json": JSON.stringify({ about: "predate specs", builds: ["moved", "fresh"] }),
  "HEAD:docs/master/no-spec-builds.json": JSON.stringify({ about: "predate specs", builds: ["moved", "fresh"] }),
};

test("a record moved between the two folders is not read as this change's build", async () => {
  const layer = repo({
    ...base,
    [`base:${BUILDS}/moved.json`]: moved,
    [`HEAD:${DAEDALUS_BUILDS}/moved.json`]: moved,
  }, [`${BUILDS}/moved.json`, `${DAEDALUS_BUILDS}/moved.json`, "packages/daedalus/src/builds.ts"]);
  const r = await Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(layer)));
  assert.deepEqual(r.builds, [], "the change moves the record and does not build it");
});

test("a record the change adds in the build method's folder is this change's build", async () => {
  const layer = repo({
    ...base,
    [`base:${BUILDS}/moved.json`]: moved,
    [`HEAD:${DAEDALUS_BUILDS}/moved.json`]: moved,
    [`HEAD:${DAEDALUS_BUILDS}/fresh.json`]: fresh,
  }, [`${BUILDS}/moved.json`, `${DAEDALUS_BUILDS}/moved.json`, `${DAEDALUS_BUILDS}/fresh.json`, "packages/daedalus/src/builds.ts"]);
  const r = await Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(layer)));
  assert.deepEqual(r.builds, ["fresh"]);
  assert.equal(r.state, "ready");
});

test("a record whose content the change edits is this change's build, wherever its file sits", async () => {
  const edited = JSON.stringify({ id: "moved", realizes: ["D11", "D12"], five_step: "e1", decisions: ["EE-339"] });
  const layer = repo({
    ...base,
    [`base:${BUILDS}/moved.json`]: moved,
    [`HEAD:${DAEDALUS_BUILDS}/moved.json`]: edited,
  },[`${BUILDS}/moved.json`, `${DAEDALUS_BUILDS}/moved.json`, "packages/daedalus/src/builds.ts"]);
  const r = await Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(layer)));
  assert.deepEqual(r.builds, ["moved"]);
});

test("a record the change removes is nobody's build", async () => {
  const layer = repo({ ...base, [`base:${BUILDS}/moved.json`]: moved }, [`${BUILDS}/moved.json`, "packages/daedalus/src/builds.ts"]);
  const r = await Effect.runPromise(preflight("/repo", "base", "HEAD").pipe(Effect.provide(layer)));
  assert.deepEqual(r.builds, []);
});
