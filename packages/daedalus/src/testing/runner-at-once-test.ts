// The corpus runs several cases at once (EE-359, EE-371): what the cases share, git's list of worktrees and the jar's
// download, is taken one at a time, and what they must not share, TLC's temporary folder, is each run's own. A stand-in
// process answers every command, so nothing here starts git or Java.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer, Schema } from "effect";
import { NodeFs } from "../../../kernel/src/ports/fs.ts";
import { Process, type ProcessRun } from "../../../kernel/src/ports/process.ts";
import { Case, type CheckEntry } from "./case.ts";
import { runCorpus, type Corpus } from "./runner.ts";

const command: CheckEntry = { id: "daedalus:x", file: "x.ts", about: "x", run: { _tag: "command", argv: ["check"] } };
const model: CheckEntry = { id: "daedalus:tlc", file: "tla.ts", about: "tlc", run: { _tag: "tlc" } };
const caseOf = Schema.decodeUnknownSync(Case);
const seed = { source: { _tag: "seed" }, about: "a", expect: "pass" };
const ids = (n: number) => Array.from({ length: n }, (_, i) => `c${i}`);

/** Runs a corpus in an empty folder with a process that takes 200 ms for a check and 10 ms for the rest, and counts how many of each kind run at once. */
const watch = async (cases: readonly Case[], kindOf: (spec: ProcessRun) => string) => {
  const root = mkdtempSync(join(tmpdir(), "daedalus-at-once-"));
  const now = new Map<string, number>();
  const most = new Map<string, number>();
  const calls: ProcessRun[] = [];
  const add = (kind: string, by: number) => {
    now.set(kind, (now.get(kind) ?? 0) + by);
    most.set(kind, Math.max(most.get(kind) ?? 0, now.get(kind) ?? 0));
  };
  const slow = Layer.succeed(Process, {
    run: (spec) => Effect.gen(function* () {
      const kind = kindOf(spec);
      calls.push(spec);
      add(kind, 1);
      yield* Effect.sleep(kind === "check" ? "200 millis" : "10 millis");
      add(kind, -1);
      return { status: 0, stdout: spec.args?.includes("--git-common-dir") === true ? join(root, ".git") : "", stderr: "" };
    }),
  });
  mkdirSync(join(root, "m"));
  writeFileSync(join(root, "m", "M.tla"), "");
  mkdirSync(join(root, "packages/daedalus/scripts"), { recursive: true });
  writeFileSync(join(root, "packages/daedalus/scripts/tla.ts"), [
    `import { Effect } from ${JSON.stringify(import.meta.resolve("effect"))};`,
    "let asking = 0;",
    `export const moduleFor = () => "M.tla";`,
    "export const tlaJar = () => Effect.gen(function* () {",
    `  if (++asking > 1) return yield* Effect.fail({ message: "two runs asked for the jar at once" });`,
    `  yield* Effect.sleep("5 millis");`,
    "  asking--;",
    `  return "/jar";`,
    "});",
  ].join("\n"));
  const corpus: Corpus = { entries: [command, model], cases, baseline: { about: "", checks: [], models: [] } };
  try {
    const results = await Effect.runPromise(runCorpus(root, corpus).pipe(Effect.provide(Layer.mergeAll(NodeFs, slow))));
    return { results, calls, most };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test("cases run several at once, every one runs, and the results keep the corpus's order", async () => {
  const cases = ids(12).map((id) => caseOf({ ...seed, id, check: command.id }));
  const { results, calls, most } = await watch(cases, (s) => s.command);
  assert.deepEqual(results.map((r) => [r.case.id, r.outcome]), ids(12).map((id) => [id, "ok"]));
  assert.equal(calls.filter((s) => s.command === "check").length, 12);
  assert.equal(most.get("check"), 4);
});

test("git adds, prunes and removes one worktree at a time, because the worktrees share one list", async () => {
  const cases = ids(6).map((id) => caseOf({ ...seed, id, check: command.id, edits: [{ write: "a.txt", text: "a" }] }));
  const { results, calls, most } = await watch(cases, (s) => s.args?.includes("worktree") === true ? "worktree" : s.command);
  assert.deepEqual(results.map((r) => r.outcome), ids(6).map(() => "ok"));
  assert.equal(calls.filter((s) => s.args?.includes("add") === true && s.args.includes("worktree")).length, 6);
  assert.equal(most.get("worktree"), 1);
  assert.ok((most.get("check") ?? 0) > 1, "the checks themselves run at once");
});

test("each TLC run unpacks its modules in its own folder, and the jar is asked for one run at a time", async () => {
  const cases = ids(8).map((id) => caseOf({ ...seed, id, check: model.id, args: ["m", "design.cfg"] }));
  const { results, calls } = await watch(cases, (s) => s.command);
  assert.deepEqual(results.map((r) => r.observed.text), ids(8).map(() => "holds"));
  const folders = calls.filter((s) => s.args?.includes("tlc2.TLC") === true).map((s) => {
    const args = s.args ?? [];
    const meta = args[args.indexOf("-metadir") + 1];
    assert.ok(args.includes(`-Djava.io.tmpdir=${meta}`), "Java's temporary folder is the run's own");
    return meta;
  });
  assert.equal(new Set(folders).size, 8);
});
