// The preflight's drift gate: a build whose spec inputs changed on main after its skeleton was cut reads "re-cut
// needed" and is not claimable, because its frozen tests were written against the old contract (run-pin, 2026-12-17).
// The inputs are the spec's model folders and the kind contracts of the kinds it names; nothing is stored, the drift is
// read from git between the skeleton and the base.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../../../packages/naive/src/core/effect/fs.ts";
import { runProcess } from "../../../packages/naive/src/core/effect/process.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";
import { drifted, specInputs, specNodes, type BuildRecord, type SpecEvidence } from "./preflight.ts";
import { claimable } from "./claims.ts";

const MODEL = "docs/master/models/run";
const CONTRACT = "docs/master/B15-programs/kinds/run.json";
const spec = {
  version: 1,
  kinds: [{ kind: "run", model: MODEL, design_cfg: "design.cfg", bug_cfgs: ["bug.cfg"] }],
  effect: [], edge_cases: [], acceptance: ["t-test.ts"], skeleton: "abc", frozen: ["t-test.ts"], agreed_by: "EE-1",
};
const record: BuildRecord = { id: "b", realizes: ["B15"], five_step: "x", decisions: [], spec } as unknown as BuildRecord;

test("the spec's inputs are its model folders and the contract of each kind it names, found among the base's files", () => {
  const files = [CONTRACT, "docs/master/B6-decisions/kinds/decision.json", `${MODEL}/Run.tla`, "docs/master/B15-programs/kinds/runner.json"];
  assert.deepEqual(specInputs(spec, files), [CONTRACT, MODEL]);
});
test("a drifted input fails a re-cut-needed node that names the build and the path; no drift adds no node", () => {
  const ev = (paths: readonly string[]): SpecEvidence => ({ models: new Map(), skeletonAncestor: true, specHashAtSkeleton: null, tests: new Map(), frozenChanged: [], drifted: paths });
  const recut = (paths: readonly string[]) => specNodes([record], new Map([["b", ev(paths)]]), new Set()).filter((n) => n.id.startsWith("re-cut-needed/"));
  assert.deepEqual(recut([]), []);
  const nodes = recut([CONTRACT]);
  assert.deepEqual(nodes.map((n) => [n.id, n.stage]), [[`re-cut-needed/b/${CONTRACT}`, "open"]]);
});
test("a build that needs a re-cut is not claimable, even when its only other failing nodes are acceptance tests", () => {
  const r = { kind: "build", builds: ["b"], state: "encoded", gate: "test", failing: ["test/t-test.ts", `re-cut-needed/b/${CONTRACT}`] } as const;
  assert.equal(claimable(r), "re-cut needed");
  assert.equal(claimable({ ...r, failing: ["test/t-test.ts"] }), "ready");
});

const git = (repo: string, ...args: readonly string[]) =>
  runProcess({ feature: "test", command: "git", args, cwd: repo }).pipe(
    Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))),
  );

/** A skeleton, then main changing the contract, the model, and an unrelated file, each on its own branch. */
const history = Effect.fn("preflight-drift-test.history")(function* () {
  const fs = yield* VentureFs;
  const repo = yield* fs.makeTempDirectory("naive-drift-");
  const write = (path: string, text: string) => fs.writeText(join(repo, path), text);
  const commit = (message: string) => git(repo, "add", "-A").pipe(
    Effect.andThen(git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", message)),
    Effect.andThen(git(repo, "rev-parse", "HEAD")),
  );
  yield* git(repo, "init", "-q", "-b", "main");
  yield* write(CONTRACT, "{\"states\": [\"open\"]}\n");
  yield* write(`${MODEL}/Run.tla`, "---- MODULE Run ----\n====\n");
  yield* write("README.md", "a repository\n");
  const skeleton = yield* commit("skeleton");
  for (const [branch, path, text] of [["contract", CONTRACT, "{\"states\": [\"open\", \"held\"]}\n"], ["model", `${MODEL}/Run.tla`, "---- MODULE Run ----\nx == 1\n====\n"], ["other", "README.md", "changed\n"]] as const) {
    yield* git(repo, "checkout", "-q", "-b", branch, skeleton);
    yield* write(path, text);
    yield* commit(`main changes ${path}`);
  }
  const read = Effect.fn("preflight-drift-test.read")(function* () {
    const out: Record<string, readonly string[]> = {};
    for (const base of ["contract", "model", "other"]) out[base] = yield* drifted(repo, skeleton, base, [CONTRACT, MODEL]);
    return out;
  });
  return yield* read().pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
});

test("against real history: a contract or model main changed since the skeleton has drifted; another file has not", async () => {
  const out = await runPromise(history());
  assert.deepEqual(out["contract"], [CONTRACT]);
  assert.deepEqual(out["model"], [`${MODEL}/Run.tla`]);
  assert.deepEqual(out["other"], []);
});
