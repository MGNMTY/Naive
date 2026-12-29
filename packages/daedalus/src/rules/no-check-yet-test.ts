// A rule can stand in the registry before its check is written (EE-431's candidate rules). Such a rule is never started
// and never passes: a run of something else is not a run of its check, so its claim needs support (EE-757).
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import { assuranceCaseOf } from "./assurance.ts";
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
