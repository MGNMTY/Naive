// Every rule whose check is written hands over its findings one by one (EE-730, EE-762): the file and line are taken from
// where a finding's words begin, and only a file that is there becomes an address in the log.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { findingsLine, foundAt } from "../../../effect-base/src/findings.ts";
import { MemoryFs } from "../../../effect-base/src/fs.ts";
import { ProcessFake, type ProcessResult } from "../../../effect-base/src/process.ts";
import { lostFound } from "../../scripts/preflight-lost.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import { checkRoot, ROOT_LIST } from "../root.ts";
import { RULES } from "./registry.ts";
import { LOCATED } from "./sarif.ts";

const out = (stdout: string, status = 0): ProcessResult => ({ status, stdout, stderr: "" });

test("a finding's file and line are read from where its words begin, after a rule's name if there is one, and its words stay whole", () => {
  for (const [said, file, line] of [
    ["docs/a.md:3: a word is wrong", "docs/a.md", 3],
    ["docs/a.md: a section is missing", "docs/a.md", undefined],
    ["present: packages/b/src/c.ts names a file that is gone", "packages/b/src/c.ts", undefined],
    ["package.json is not listed", "package.json", undefined],
    ["the list in docs/a.md is too long", undefined, undefined],
    ["EE-731: no enforcer", undefined, undefined],
    ["/tmp/a.md:3: outside", undefined, undefined],
  ] as const) {
    const found = foundAt(said);
    assert.deepEqual([found.message, found.file, found.line], [said, file, line], said);
  }
});

test("every rule in force whose check is written gives a result for each finding", () => {
  const written = RULES.filter((r) => !r.retired && (r.run._tag !== "command" || r.run.argv.length > 0));
  assert.deepEqual(written.filter((r) => !LOCATED.has(r.id)).map((r) => r.id), []);
});

test("a finding keeps its file only when that file is there, and keeps its words either way", async () => {
  const line = findingsLine([{ message: "docs/a.md:3: wrong", file: "docs/a.md", line: 3 }, { message: "docs/gone.md: listed but gone", file: "docs/gone.md" }, { message: "up", file: "../x.md", line: 1 }]);
  const layer = Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs({ "/repo/docs/a.md": "x" }), ProcessFake(() => out(line, 1)), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: [] } })));
  const said = await Effect.runPromise(Effect.provide(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkRule("/repo", "daedalus:builds"); }), layer));
  assert.deepEqual([said.ok, said.findingsCount], [false, 3]);
  assert.deepEqual(said.findings, [{ message: "docs/a.md:3: wrong", file: "docs/a.md", line: 3 }, { message: "docs/gone.md: listed but gone" }, { message: "up" }]);
});

test("the root rule reads the root: a file its list does not name and a listed one that is gone are each a finding", async () => {
  const list = JSON.stringify({ says: "x", folders: ["docs"], files: ["README.md", "LICENSE"] });
  const errors = await Effect.runPromise(checkRoot("/repo").pipe(Effect.provide(Layer.merge(MemoryFs({ [`/repo/${ROOT_LIST}`]: list }), ProcessFake(() => out("README.md\nstray.txt\ndocs/a.md\n"))))));
  assert.equal(errors.length, 2);
  assert.match(errors[0]!, /^LICENSE: listed in .* but gone/);
  assert.match(errors[1]!, /^stray\.txt: a root file/);
});

test("the root rule could not run where git lists nothing for it", async () => {
  const e = await Effect.runPromise(checkRoot("/repo").pipe(Effect.flip, Effect.provide(Layer.merge(MemoryFs({}), ProcessFake(() => ({ status: 128, stdout: "", stderr: "not a git repository" }))))));
  assert.match(e.message, /not a git repository/);
});

test("a decision taken out and a commit undone are one finding each", () => {
  const found = lostFound({ decisions: ["EE-1"], undone: [{ sha: "0123456789abc", subject: "feat: x", paths: ["a.ts", "b.ts"] }] });
  assert.deepEqual(found.map((f) => f.message), ["EE-1 is in force and its file is deleted, with no decision that supersedes it", 'it undoes 012345678 "feat: x" in a.ts, b.ts']);
});
