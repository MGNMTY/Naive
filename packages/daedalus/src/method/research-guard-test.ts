// The build method asks a person only about a sketch whose research is clean and current (EE-517).
// Each case is one bug config of docs/master/daedalus/models/method-run/MethodRun.tla, tried on the real program.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Cause, Effect, Exit, Layer } from "effect";
import type { Finding, Rule } from "../research/practice.ts";
import type { PromptBundle } from "./prompts.ts";
import {
  advanceToSketch,
  executeStageStep,
  makeMemoryBaseCommitPort,
  makeMemoryMethodRunStore,
  recordResearch,
  requestAgreement,
  startMethodRun,
  type BaseCommitPort,
  type MethodRunStore,
} from "./run.ts";
import { checkMethodRunInvariants, type MethodRunRecord } from "./schema.ts";

const bundle: PromptBundle = {
  bundleHash: "h1",
  daedalusVersion: "d1",
  pstackVersion: "p1",
  instructions: { sketching: { id: "sketching", file: "sketching.md", version: "v1", status: "in-force", extendsPstackPrinciple: "none", stages: ["sketch"], text: "Sketch it." } },
};
const finding = (rule: Rule): Finding => ({ view: "some-view", rule, message: `${rule} found` });

const run = <A, E>(effect: Effect.Effect<A, E, BaseCommitPort | MethodRunStore>): Promise<Exit.Exit<A, E>> =>
  Effect.runPromiseExit(effect.pipe(Effect.provide(Layer.mergeAll(makeMemoryBaseCommitPort({ mainSha: "s1" }).layer, makeMemoryMethodRunStore()))));

const inSketch = Effect.gen(function* () {
  return yield* advanceToSketch(yield* startMethodRun({ id: "r", target: "t", actor: "a", watchedPaths: [], bundle }), "a");
});

const refusedBecause = (exit: Exit.Exit<unknown, unknown>, reason: RegExp): void => {
  assert.ok(Exit.isFailure(exit), "a person was asked");
  const error = Cause.findErrorOption(exit.cause);
  assert.equal(error._tag, "Some");
  if (error._tag !== "Some") return;
  const e = error.value as { readonly rule?: string; readonly message?: string };
  assert.equal(e.rule, "EE-517:research-before-agreement");
  assert.match(e.message ?? "", reason);
};

const ask = (findings: readonly Finding[]) => Effect.gen(function* () {
  return yield* requestAgreement(yield* recordResearch(yield* inSketch, { findings, actor: "a" }), "a");
});

test("clean research on the sketch lets a person be asked", async () => {
  const exit = await run(ask([]));
  assert.ok(Exit.isSuccess(exit));
  assert.equal(exit.value.stage, "agree");
  assert.deepEqual(checkMethodRunInvariants(exit.value), []);
});

test("unresearched.cfg: a sketch nobody researched is refused", async () => {
  refusedBecause(await run(Effect.flatMap(inSketch, (r) => requestAgreement(r, "a"))), /nobody has researched/);
});

test("openexperiment.cfg: an open experiment is refused, even beside other findings", async () => {
  refusedBecause(await run(ask([finding("broken"), finding("experiment-open")])), /experiment/);
});

test("a broken practice with no designed answer is refused", async () => {
  refusedBecause(await run(ask([finding("broken")])), /no designed answer/);
});

test("staleresearch.cfg: a sketch step after the research makes it stale, and running it again clears that", async () => {
  const again = (r: MethodRunRecord) => executeStageStep(r, {
    stage: "sketch", engine: "generate", actor: "a", instructionId: "sketching", bundle,
    step: () => Effect.succeed({ output: "a new concept", tokensUsed: 1 }),
  });
  const changed = Effect.gen(function* () {
    return (yield* again(yield* recordResearch(yield* inSketch, { findings: [], actor: "a" }))).run;
  });
  refusedBecause(await run(Effect.flatMap(changed, (r) => requestAgreement(r, "a"))), /changed after its research/);
  const exit = await run(Effect.gen(function* () {
    return yield* requestAgreement(yield* recordResearch(yield* changed, { findings: [], actor: "a" }), "a");
  }));
  assert.ok(Exit.isSuccess(exit));
});

test("the invariant catches a record that reached a person without research", async () => {
  const exit = await run(ask([]));
  assert.ok(Exit.isSuccess(exit));
  for (const bad of [{ research: "none" }, { research: "broken" }, { research: "experiment" }, { researchCovers: false }] as const)
    assert.match(checkMethodRunInvariants({ ...exit.value, ...bad }).join(), /ResearchBeforeAgreement/);
});
