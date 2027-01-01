// A rule can stand in the registry before its check is written (EE-431's candidate rules). Such a rule is never started
// and never passes: a run of something else is not a run of its check, so its claim needs support (EE-757). It is the same in
// the case of a build: a run that failed counts only against the item it answers (EE-801).
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import { JUDGED, type BuildFacts } from "../essence/build-things.ts";
import { assuranceCaseOf } from "./assurance.ts";
import { buildCaseOf, type Made } from "./build-case.ts";
import { madeOf } from "./build-case-read.ts";
import { dispatchRule } from "./dispatch.ts";
import { RULES } from "./registry.ts";

const CANDIDATES = ["daedalus:first-consumer", "daedalus:readiness-real-use", "daedalus:subsystem.leaky-view", "daedalus:subsystem.split-candidate", "daedalus:subsystem.unrecognized"];

test("no rule in force has a command that only lists the registry", () => {
  const listing = RULES.filter((r) => !r.retired && r.run._tag === "command" && r.run.argv.includes("rules") && r.run.argv.includes("list"));
  assert.deepEqual(listing.map((r) => r.id), []);
});

test("a rule with no check of its own is not started, and says so", async () => {
  for (const id of CANDIDATES) {
    const proc = fakeProcess();
    const refused = await Effect.runPromise(dispatchRule(id, { root: "/repo" }).pipe(Effect.flip, Effect.provide(Layer.succeed(Process, proc))));
    assert.equal(refused._tag, "CannotRun", id);
    assert.match(refused.message, /has no check of its own yet/, id);
    assert.equal(proc.calls.length, 0, id);
  }
});

test("in the log of a whole run it has no result, and its claim needs support", async () => {
  const layer = Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs({}), Layer.succeed(Process, fakeProcess()), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: [] } })));
  const log = await Effect.runPromise(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkAll("/repo"); }).pipe(Effect.provide(layer)));
  const made = assuranceCaseOf(log, RULES, { gid: "claim:build:demo", name: "demo", description: "The change breaks none of the rules a change must pass." }, { at: "2026-12-29", logLocation: "run.sarif" });
  const notRun = (log.runs[0]!.invocations![0]!.toolExecutionNotifications ?? []).map((n) => n.associatedRule!.id!);
  for (const id of CANDIDATES) {
    assert.deepEqual((log.runs[0]!.results ?? []).filter((r) => r.ruleId === id), [], id);
    assert.ok(notRun.includes(id), id);
    const claim = made.argumentPackage.argumentationElement.find((e) => e.gid === `claim:${id}`);
    assert.equal(claim?.type === "Claim" ? claim.assertionDeclaration : undefined, "needsSupport", id);
  }
});

test("a run that failed is not what says no of a build's item that only waits for something else, so that item needs support (EE-801)", () => {
  const facts: BuildFacts = {
    record: true, decisions: ["EE-1"], planLine: true, realizes: ["D11"], acceptance: 1, readiness: "encoded", recordedBeforeTheRule: false, recordedBeforeTheItems: false,
    buildOrBuy: { explored: "a library", decided: "build" }, rank: 3, outside: [], claimed: false, testsPass: true, verifier: "fail", merged: false, about: "a sum", specified: true,
    shown: { changes: ["packages/x/a.ts"], unnamed: [], undescribed: [], neededBy: [], reaches: [], untested: [], stubs: [], records: 1 },
    told: { constraints: [], outcomes: [], task: null, judged: {} }, report: "https://example.test/report", joins: true, checksWaited: [], testedJoined: false, tokensSpent: 8,
  };
  const failed = (name: string): Made => ({ name, version: "a".repeat(40), date: "2026-12-31T10:00:00Z", location: `at/${name}`, by: ["TEST runner"], failed: true });
  const made = buildCaseOf({ id: "b1", facts, rules: [], evidence: { preflight: failed("preflight"), verifier: failed("verifier") }, judgedAt: {} }).argumentPackage.argumentationElement;
  const declared = (item: string) => { const e = made.find((c) => c.type === "Claim" && c.description === item); return e?.type === "Claim" ? [e.assertionDeclaration, made.some((l) => l.type === "AssertedEvidence" && l.target === e.gid)] : undefined; };
  for (const item of JUDGED) assert.deepEqual(declared(item), ["needsSupport", false], `nobody judged it: ${item}`);
  assert.deepEqual(declared("Verification report is stored and available for future reference."), ["needsSupport", false], "the report is there, and it is not on main");
  assert.deepEqual(declared("The development and developer testing of the code that implements the Requirement Item is complete."), ["defeated", true], "the preflight that failed answers this one");
});

test("each piece of evidence of a build names who last changed it, and not whoever built this change (EE-801)", async () => {
  const log: Readonly<Record<string, string>> = {
    "docs/master/five-step/e1.json": "2026-12-01T10:00:00Z\nTEST author\nb0 TEST:planner\n", "docs/master": "2026-12-02T10:00:00Z\nTEST author\n\n",
    "docs/master/daedalus/builds/b1.json": "2026-12-03T10:00:00Z\nTEST author\nb1 TEST:builder\nb1 TEST:builder\n",
  };
  const proc = fakeProcess(({ args }) => ({ status: 0, stdout: args?.[0] === "log" ? log[args.at(-1)!] ?? "" : "a".repeat(40), stderr: "" }));
  const record = { id: "b1", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"] };
  const made = await Effect.runPromise(madeOf("/nowhere/repo", { base: "main", head: "HEAD" }, { path: "docs/master/daedalus/builds/b1.json", record, builders: ["TEST:builder"], readiness: "ready", claimed: false, report: null }, null).pipe(Effect.provide(Layer.succeed(Process, proc))));
  const said = (source: "record" | "plan line" | "views") => [made[source]?.by, made[source]?.date];
  assert.deepEqual(said("plan line"), [["TEST:planner"], "2026-12-01T10:00:00Z"]);
  assert.deepEqual(said("views"), [["TEST author"], "2026-12-02T10:00:00Z"]);
  assert.deepEqual(said("record"), [["TEST:builder"], "2026-12-03T10:00:00Z"]);
  assert.match(made.method!.name, /as the installed Daedalus gives it$/, "a file of a Daedalus that stands outside this repository");
  for (const [source, one] of Object.entries(made)) assert.ok(one.by.length > 0 || source === "method", source);
});
