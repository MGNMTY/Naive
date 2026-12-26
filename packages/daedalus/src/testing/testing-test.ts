// The build kit's testing phase (EE-359): judging a case, reading a check's output, the corpus's coverage, when a
// health run is due and which issues it files. The bug configs of docs/master/daedalus/models/health-run each have a test here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Schema } from "effect";
import { argvOf, Case, judge, readExit, readTlc } from "./case.ts";
import { coverage, type Baseline, type Tree } from "./coverage.ts";
import { checkOf, due, EVERY, issuePlan, titleOf } from "./health.ts";
import { applyEdit, coverageCorpus, type Corpus } from "./runner.ts";
import { MemoryFs, Files } from "../../../effect-base/src/fs.ts";

const decode = Schema.decodeUnknownSync(Case);
const good = decode({ id: "good", check: "daedalus:x", source: { _tag: "seed" }, about: "main", expect: "pass" });
const bad = decode({ id: "bad", check: "daedalus:x", source: { _tag: "pr", number: 741 }, about: "comma", expect: "fail", says: "one glob per line" });

test("a known-bad case must say what it must: a crash with a non-zero exit is not a fired check (crashcounts.cfg)", () => {
  assert.equal(judge(bad, { verdict: "fail", text: "FAIL five-step line: one glob per line" }), "ok");
  assert.equal(judge(bad, { verdict: "fail", text: "Error [ERR_MODULE_NOT_FOUND]: Cannot find module" }), "wrong-finding");
  assert.equal(judge(bad, { verdict: "pass", text: "pass" }), "silent");
  assert.equal(judge(bad, { verdict: "cannot-run", text: "no java" }), "cannot-run");
  assert.equal(judge(good, { verdict: "pass", text: "" }), "ok");
  assert.equal(judge(good, { verdict: "fail", text: "FAIL" }), "false-alarm");
});

test("a known-bad case without the finding it must print does not decode", () => {
  assert.throws(() => decode({ id: "b", check: "daedalus:x", source: { _tag: "seed" }, about: "a", expect: "fail" }));
  assert.throws(() => decode({ id: "b", check: "x", source: { _tag: "seed" }, about: "a", expect: "pass" }));
});

test("an exit status reads as pass, fail or cannot run", () => {
  assert.equal(readExit(0, "").verdict, "pass");
  assert.equal(readExit(1, "").verdict, "fail");
  assert.equal(readExit(2, "").verdict, "cannot-run");
  assert.equal(readExit(null, "").verdict, "cannot-run");
});

test("TLC's output reads as the rule it broke", () => {
  assert.deepEqual(readTlc(0, "Model checking completed. No error has been found."), { verdict: "pass", text: "holds" });
  assert.deepEqual(readTlc(12, "Error: Invariant Safe is violated.\nError: The behavior up to this point is:"), { verdict: "fail", text: "breaks Safe" });
  assert.deepEqual(readTlc(11, "Error: Deadlock reached."), { verdict: "fail", text: "breaks deadlock" });
  assert.deepEqual(readTlc(13, "Error: Temporal properties were violated.\nError: Property Live is violated."), { verdict: "fail", text: "breaks Live" });
  assert.deepEqual(readTlc(13, "Error: Action property PastKept is violated.\nError: The behavior up to this point is:"), { verdict: "fail", text: "breaks PastKept" });
  assert.equal(readTlc(255, "Error: parse error").verdict, "cannot-run");
});

test("a case's argv fills its commits and its arguments", () => {
  const c = decode({ id: "p", check: "daedalus:x", source: { _tag: "seed" }, about: "a", expect: "pass", args: ["--json"] });
  assert.deepEqual(argvOf(["node", "s.ts", "--base", "{base}", "--head", "{head}"], c, { base: "b1", head: "h1" }), ["node", "s.ts", "--base", "b1", "--head", "h1", "--json"]);
  assert.deepEqual(argvOf(["node", "s.ts", "{args}", "--check"], c, { base: "b", head: "h" }), ["node", "s.ts", "--json", "--check"]);
});

const entry = { id: "daedalus:x", file: "scripts/x.ts", about: "x", run: { _tag: "command" as const, argv: ["node", "scripts/x.ts"] as [string, ...string[]] } };
const tree: Tree = { checkFiles: ["packages/naive/src/checks/check-a.ts", "packages/naive/src/checks/check-b.ts"], models: new Map([["m", ["design.cfg", "bug.cfg"]]]) };
const baseline: Baseline = { about: "", checks: ["packages/naive/src/checks/check-a.ts", "packages/naive/src/checks/check-b.ts"], models: ["m"] };

test("the corpus is whole when every entry has a known-good and a known-bad case and the baseline lists the rest", () => {
  assert.deepEqual(coverage(tree, [entry], [good, bad], baseline), []);
});

test("an entry with no known-good case is a gap: a check failing on main would count as firing (nobaseline.cfg)", () => {
  assert.match(coverage(tree, [entry], [bad], baseline).map((g) => g.problem).join("\n"), /known-good/);
  assert.match(coverage(tree, [entry], [good], baseline).map((g) => g.problem).join("\n"), /known-bad/);
});

test("a check file or a model in neither the corpus nor the baseline is a gap, and the baseline may only shrink", () => {
  const less: Baseline = { about: "", checks: ["packages/naive/src/checks/check-a.ts"], models: [] };
  const gaps = coverage(tree, [entry], [good, bad], less).map((g) => g.about);
  assert.ok(gaps.includes("packages/naive/src/checks/check-b.ts"));
  assert.ok(gaps.includes("m"));
  const covered = { ...entry, file: "packages/naive/src/checks/check-a.ts" };
  assert.match(coverage(tree, [covered], [good, bad], baseline).map((g) => g.problem).join("\n"), /remove it from the baseline/);
});

test("a model case covers its model only when every config of the model has one", () => {
  const tlcEntry = { id: "daedalus:tlc", file: "packages/daedalus/scripts/tla.ts", about: "tlc", run: { _tag: "tlc" as const } };
  const design = decode({ id: "m-design", check: "daedalus:tlc", source: { _tag: "model", model: "m", cfg: "design.cfg" }, about: "", expect: "pass" });
  const bug = decode({ id: "m-bug", check: "daedalus:tlc", source: { _tag: "model", model: "m", cfg: "bug.cfg" }, about: "", expect: "fail", says: "breaks Safe" });
  const noModels: Baseline = { ...baseline, models: [] };
  assert.deepEqual(coverage(tree, [entry, tlcEntry], [good, bad, design, bug], noModels), []);
  assert.ok(coverage(tree, [entry, tlcEntry], [good, bad, design], noModels).some((g) => g.about === "m"));
});

test("a case naming no entry, and two cases with one id, are gaps", () => {
  const stray = decode({ id: "stray", check: "daedalus:nope", source: { _tag: "seed" }, about: "", expect: "pass" });
  assert.ok(coverage(tree, [entry], [good, bad, stray], baseline).some((g) => g.about === "stray"));
  assert.ok(coverage(tree, [entry], [good, bad, good], baseline).some((g) => g.about === "good"));
});

test("a run is due nightly, by hand, and on the push that crosses each 20th merge", () => {
  assert.equal(EVERY, 20);
  assert.equal(due({ kind: "schedule" }), true);
  assert.equal(due({ kind: "manual" }), true);
  assert.equal(due({ kind: "push", before: 38, after: 39 }), false);
  assert.equal(due({ kind: "push", before: 39, after: 40 }), true);
  assert.equal(due({ kind: "push", before: 40, after: 41 }), false);
  assert.equal(due({ kind: "push", before: 37, after: 42 }), true);
  const runs = Array.from({ length: 100 }, (_, i) => due({ kind: "push", before: i, after: i + 1 })).filter(Boolean).length;
  assert.equal(runs, 5);
});

const silentRun = [{ check: "daedalus:x", outcomes: [{ case: "bad", outcome: "silent" as const, text: "pass" }] }];
const okRun = [{ check: "daedalus:x", outcomes: [{ case: "bad", outcome: "ok" as const, text: "FAIL" }] }];

test("a check that did not fire gets one issue, and the next run comments on it rather than opening another (nodedupe.cfg)", () => {
  const first = issuePlan(silentRun, [], "run-1");
  assert.equal(first.length, 1);
  assert.equal(first[0]?.kind, "open");
  assert.equal(first[0]?.kind === "open" ? first[0].title : "", titleOf("daedalus:x"));
  assert.match(first[0]?.body ?? "", /bad: silent/);
  const second = issuePlan(silentRun, [{ number: 7, check: "daedalus:x" }], "run-2");
  assert.deepEqual(second.map((a) => a.kind), ["comment"]);
});

test("the first run after a fix closes the check's issue, and a healthy run with no issue files nothing", () => {
  assert.deepEqual(issuePlan(okRun, [{ number: 7, check: "daedalus:x" }], "run-3").map((a) => [a.kind, a.kind === "open" ? 0 : a.number]), [["close", 7]]);
  assert.deepEqual(issuePlan(okRun, [], "run-4"), []);
});

test("an issue title reads back as its check", () => {
  assert.equal(checkOf(titleOf("daedalus:rule-map")), "daedalus:rule-map");
  assert.equal(checkOf("Something else"), undefined);
});

test("coverage is held to the corpus of the checkout under test, so a change that adds a check with its entry passes a released kit; a checkout with no corpus is held to the kit's", () => {
  const kit: Corpus = { entries: [], cases: [], baseline: { about: "the kit's", checks: ["checks/check-old.ts"], models: [] } };
  const entry = { id: "daedalus:new", file: "checks/check-new.ts", about: "A new check.", run: { _tag: "command", argv: ["node", "checks/check-new.ts"] } };
  const cases = [
    { id: "new-holds", check: "daedalus:new", source: { _tag: "seed" }, about: "It holds.", expect: "pass" },
    { id: "new-breaks", check: "daedalus:new", source: { _tag: "seed" }, about: "It breaks.", edits: [{ remove: "x" }], expect: "fail", says: "broken" },
  ];
  const tree = {
    "/w/packages/daedalus/corpus/checks.json": JSON.stringify([entry]),
    "/w/packages/daedalus/corpus/cases/seed-new.json": JSON.stringify(cases),
    "/w/packages/daedalus/corpus/baseline.json": JSON.stringify({ about: "the tree's", checks: ["checks/check-old.ts"], models: [] }),
  };
  const mine = Effect.runSync(coverageCorpus("/w", kit).pipe(Effect.provide(MemoryFs(tree))));
  const files = { checkFiles: ["checks/check-old.ts", "checks/check-new.ts"], models: new Map<string, readonly string[]>() };
  assert.deepEqual(coverage(files, mine.entries, mine.cases, mine.baseline), []);
  assert.equal(coverage(files, kit.entries, kit.cases, kit.baseline).length, 1, "held to the kit's corpus, the new check is a gap no change could close");
  assert.equal(Effect.runSync(coverageCorpus("/elsewhere", kit).pipe(Effect.provide(MemoryFs(tree)))), kit);
});

test("edits write, replace and remove a file of the checkout", () => {
  const files = { "/w/a.txt": "one, two", "/w/b.txt": "x" };
  const program = Effect.gen(function* () {
    yield* applyEdit("/w", { replace: "a.txt", from: "one, two", to: "one" });
    yield* applyEdit("/w", { write: "c/d.txt", text: "new" });
    yield* applyEdit("/w", { remove: "b.txt" });
    const fs = yield* Files;
    return [yield* fs.readText("/w/a.txt"), yield* fs.readText("/w/c/d.txt"), yield* fs.exists("/w/b.txt")];
  });
  assert.deepEqual(Effect.runSync(program.pipe(Effect.provide(MemoryFs(files)))), ["one", "new", false]);
});

test("a replace whose text is not in the file is a case that cannot run, never a silent no-op", () => {
  const program = applyEdit("/w", { replace: "a.txt", from: "absent", to: "x" });
  const exit = Effect.runSyncExit(program.pipe(Effect.provide(MemoryFs({ "/w/a.txt": "text" }))));
  assert.equal(exit._tag, "Failure");
});

test("our pin decodes and names a release tag", async () => {
  const { readFileSync } = await import("node:fs");
  const { Pin, PIN, tagOf } = await import("./release.ts");
  const pin = Schema.decodeUnknownSync(Pin)(JSON.parse(readFileSync(new URL(`../../../../${PIN}`, import.meta.url), "utf8")));
  assert.ok(pin.version === null || /^\d+\.\d+\.\d+$/.test(pin.version));
  assert.equal(tagOf("0.1.0"), "daedalus-v0.1.0");
});
