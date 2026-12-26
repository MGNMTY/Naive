// The live state of requirements (requirement-state.ts): how a contract's rules become requirements, each state from the
// runs, and the whole loop on a real repository, where a test is broken and put back.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { runPromise } from "../../effect-base/src/run.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import type { KindContract } from "../src/checks/kind-contract.ts";
import { readRequirements, rulesOf, stateOf, tally, unmet, type Claimed } from "./requirement-state.ts";
import type { Run } from "./runs.ts";

const contract = (invariants: KindContract["invariants"], fixtures: readonly string[]): KindContract => ({
  kind: "gate", machine: { from_schema: "gate" }, events: [], invariants, operations: [], services: [], records: [], derived: [],
  fixtures: fixtures.map((path) => ({ path, scenario: "s", end_state: "e" })), model_steps: [], time: null, terms: [], scope: null, open: [], not_applicable: [],
});
const tree = { files: new Set(["packages/a/gate.schema.json", "packages/a/gate.ts", "packages/a/gate-test.ts"]), words: new Set(["mayOpen"]) };
const rule = (tla: string, predicate: string) => ({ name: `the ${tla} rule`, tla, predicate });
const only = (c: KindContract, tests: Record<string, string> = {}) => rulesOf("docs/master/D1-doors/kinds/gate.json", c, new Map(Object.entries(tests)), tree)[0]!;

test("a rule's proof is each test of its contract that names it, and nothing when none does", () => {
  const c = contract([rule("Shut", "mayOpen in packages/a/gate.ts")], ["packages/a/gate-test.ts"]);
  const named = only(c, { "packages/a/gate-test.ts": "// Shut: it stays shut" });
  assert.equal(named.id, "D1/gate/Shut");
  assert.deepEqual(named.proof, { run: [["node", "packages/a/gate-test.ts"]] });
  assert.deepEqual(named.absent, []);
  assert.ok(named.files.includes("packages/a/gate.ts"));
  assert.ok("missing" in only(c, { "packages/a/gate-test.ts": "// ShutTight is another rule" }).proof);
});

test("a rule whose code is not in the tree says which", () => {
  assert.deepEqual(only(contract([rule("Shut", "mayOpen in packages/a/gone.ts")], [])).absent, ["packages/a/gone.ts"]);
  assert.deepEqual(only(contract([rule("Shut", "mayClose refuses it")], [])).absent, ["mayClose"]);
  assert.equal(only(contract([rule("Shut", "not built: no code counts the doors")], [])).absent.length, 1);
});

const claimed = (proof: Claimed["proof"], absent: readonly string[] = []): Claimed => ({ id: "D1/gate/Shut", view: "D1", from: "f", says: "s", files: [], absent, proof });
const run = (ended: Run["ended"], tree: string, at: string, command = ["node", "t"]): Run => ({ command, commit: "c", tree, at, ms: 1, ended, said: ended === "passed" ? [] : ["why"], files: [], dirs: [] });
const now = (r: Run) => r.tree === "now";
const proof = { run: [["node", "t"]] };
const state = (c: Claimed, runs: readonly Run[]) => stateOf(c, runs, now).state;

test("each state, from the code, the proof and the runs alone", () => {
  assert.equal(state(claimed(proof, ["mayClose"]), [run("passed", "now", "1")]), "not-built");
  assert.equal(state(claimed({ missing: "no test" }), []), "built");
  assert.equal(state(claimed(proof), []), "built");
  assert.equal(state(claimed({ waitsFor: "neon" }), []), "waiting");
  assert.equal(state(claimed(proof), [run("passed", "now", "1")]), "passing");
  assert.equal(state(claimed(proof), [run("failed", "now", "1")]), "failing");
  assert.equal(state(claimed({ ...proof, standsInFor: "gmail" }), [run("passed", "now", "1")]), "stand-in");
  assert.equal(state(claimed({ ...proof, standsInFor: "gmail" }), [run("failed", "now", "1")]), "failing");
  assert.equal(state(claimed(proof), [run("empty", "now", "1")]), "built");
  assert.equal(state(claimed(proof), [run("passed", "old", "1")]), "stale");
  assert.equal(state(claimed(proof), [run("failed", "old", "1")]), "stale");
});

test("a proof that met only a stand-in is counted apart and is never enough", () => {
  const r = stateOf(claimed({ ...proof, standsInFor: "gmail" }), [run("passed", "now", "1")], now);
  assert.equal(r.why, "it passes against a stand-in for gmail, and is not proven for real");
  assert.match(tally([r]), /1 stand-in only, 0 passing/);
  assert.deepEqual(unmet([r], true), [r]);
  assert.deepEqual(unmet([r], false), []);
});

test("a rule whose contract says what its tests stood in for is proven against a stand-in only", () => {
  const says = { ...rule("Shut", "mayOpen in packages/a/gate.ts"), stands_in_for: "the locksmith" };
  const named = only(contract([says], ["packages/a/gate-test.ts"]), { "packages/a/gate-test.ts": "// Shut: it stays shut" });
  assert.deepEqual(named.proof, { run: [["node", "packages/a/gate-test.ts"]], standsInFor: "the locksmith" });
  assert.ok("missing" in only(contract([says], ["packages/a/gate-test.ts"])).proof, "naming the service is no test");
});

test("the newest run on today's code decides, wherever it stands among the others", () => {
  assert.equal(state(claimed(proof), [run("passed", "now", "1"), run("failed", "now", "2")]), "failing");
  assert.equal(state(claimed(proof), [run("passed", "now", "1"), run("failed", "old", "2")]), "passing", "the code went back to what passed");
});

test("two proofs: one that fails decides, and one that has not run leaves the requirement unproved", () => {
  const two = claimed({ run: [["node", "t"], ["node", "u"]] });
  assert.equal(state(two, [run("passed", "now", "1")]), "built");
  assert.equal(state(two, [run("passed", "now", "1"), run("failed", "now", "1", ["node", "u"])]), "failing");
  assert.equal(state(two, [run("passed", "now", "1"), run("passed", "old", "1", ["node", "u"])]), "stale");
  assert.equal(state(two, [run("passed", "now", "1"), run("passed", "now", "1", ["node", "u"])]), "passing");
});

/** A small repository with one kind, its code and its test, removed when the test ends. */
const withRepo = <A, E>(use: (root: string, write: (path: string, text: string) => Effect.Effect<void, unknown, "kernel/Files">) => Effect.Effect<A, E, "kernel/Files" | "kernel/Process">) =>
  runPromise(Effect.gen(function* () {
    const fs = yield* Files;
    const root = yield* fs.makeTempDirectory("requirements-");
    const write = (path: string, text: string) => fs.writeText(join(root, path), text);
    const git = (...args: string[]) => runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: root });
    return yield* Effect.gen(function* () {
      yield* write("packages/a/gate.schema.json", "{}");
      yield* write("packages/a/gate.ts", GATE);
      yield* write("packages/a/gate-test.ts", TEST);
      yield* write("docs/master/D1-doors/kinds/gate.json", JSON.stringify(contract([rule("Shut", "mayOpen in packages/a/gate.ts")], ["packages/a/gate-test.ts"])));
      yield* git("init", "-q");
      yield* git("add", "-A");
      yield* git("commit", "-q", "-m", "one");
      return yield* use(root, write);
    }).pipe(Effect.ensuring(Effect.ignore(fs.remove(root))));
  }));
const GATE = "export const mayOpen = (locked: boolean): boolean => !locked;\n";
const TEST = `// Shut: a locked gate stays shut.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mayOpen } from "./gate.ts";
test("Shut", () => { assert.equal(mayOpen(true), false); });
`;

test("break the code and the state changes by itself, put it back and it goes back", () => withRepo((root, write) => Effect.gen(function* () {
  const read = (run: boolean) => readRequirements(root, { run }).pipe(Effect.map((r) => r.requirements[0]!));
  assert.equal((yield* read(false)).state, "built");
  const passed = yield* read(true);
  assert.equal(passed.state, "passing", passed.why);
  yield* write("packages/a/gate.ts", GATE.replace("!locked", "true"));
  assert.equal((yield* read(false)).state, "stale", "nothing ran, and the pass is no longer about this code");
  const broken = yield* read(true);
  assert.equal(broken.state, "failing", broken.why);
  yield* write("packages/a/gate.ts", GATE);
  const back = yield* read(false);
  assert.equal(back.state, "passing", "the first run is about this very code");
  assert.equal(back.run!.at, passed.run!.at);
})));

test("a proof whose own code changed while it ran is not recorded, because no one version gave that result", () => withRepo((root, write) => Effect.gen(function* () {
  yield* write("packages/a/gate-test.ts", `${TEST}import { appendFileSync } from "node:fs";
test("someone saves the code meanwhile", () => { appendFileSync(new URL("./gate.ts", import.meta.url), "// saved\\n"); });
`);
  const read = yield* readRequirements(root, { run: true });
  assert.deepEqual(read.moved, [["node", "packages/a/gate-test.ts"]]);
  assert.equal(read.ran, 0);
  assert.equal(read.requirements[0]!.state, "built", "it was never recorded, so it proves nothing");
})));

test("a contract file that names what its test stood in for reads stand-in only after a pass, and an empty name is refused", () => withRepo((root, write) => Effect.gen(function* () {
  const file = "docs/master/D1-doors/kinds/gate.json";
  const says = (stands_in_for: string) => JSON.stringify(contract([{ ...rule("Shut", "mayOpen in packages/a/gate.ts"), stands_in_for }], ["packages/a/gate-test.ts"]));
  yield* write(file, says("the locksmith"));
  const [read] = (yield* readRequirements(root, { run: true })).requirements;
  assert.equal(read?.state, "stand-in", read?.why);
  assert.match(read?.why ?? "", /stand-in for the locksmith/);
  yield* write(file, says(""));
  assert.equal((yield* Effect.exit(readRequirements(root, { run: false })))._tag, "Failure");
})));

test("a file no run read changes nothing, and a new commit alone changes nothing", () => withRepo((root, write) => Effect.gen(function* () {
  yield* readRequirements(root, { run: true });
  yield* write("packages/a/other.ts", "export const other = 1;\n");
  yield* runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qam", "two", "--allow-empty"], cwd: root });
  assert.equal((yield* readRequirements(root, { run: false })).requirements[0]!.state, "passing");
})));

test("a state written by hand is refused", () => withRepo((root, write) => Effect.gen(function* () {
  const typed = contract([{ ...rule("Shut", "mayOpen"), state: "passing" } as KindContract["invariants"][number]], []);
  yield* write("docs/master/D1-doors/kinds/gate.json", JSON.stringify(typed));
  const e = yield* Effect.flip(readRequirements(root, { run: false }));
  assert.equal(e._tag, "Refused");
  assert.match(e.message, /gate\.json.*state/s);
})));

test("a recorder that died halfway spoils only its own line", () => withRepo((root) => Effect.gen(function* () {
  yield* readRequirements(root, { run: true });
  const fs = yield* Files;
  yield* fs.append(join(root, ".git/daedalus/runs.jsonl"), '{"command":["node"');
  const read = yield* readRequirements(root, { run: false });
  assert.equal(read.requirements[0]!.state, "passing");
  assert.equal(read.unreadable, 1);
  yield* readRequirements(root, { run: true });
  assert.equal((yield* readRequirements(root, { run: false })).unreadable, 1);
})));

test("two recorders at once both record", () => withRepo((root) => Effect.gen(function* () {
  yield* Effect.all([readRequirements(root, { run: true }), readRequirements(root, { run: true })], { concurrency: "unbounded" });
  const read = yield* readRequirements(root, { run: false });
  assert.equal(read.requirements[0]!.state, "passing");
  assert.equal(read.unreadable, 0);
})));
