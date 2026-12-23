// Unit and integration tests for Daedalus Build Method Program (D14, EE-369, EE-393, EE-413, EE-445, EE-447, EE-448, EE-475).
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Cause, Duration, Effect, Exit, Layer, Schema } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { NodeFs } from "../../../kernel/src/ports/fs.ts";
import { DEFAULT_STAGE_BUDGETS, validateStageBudgets, type StageBudgetConfig } from "./config.ts";
import {
  computeBundleHash,
  findOrphanInstructions,
  hasGapHuntConceptFamilies,
  loadPromptBundle,
  resolvePinnedPrompt,
  WORK_INSTRUCTION_SPECS,
  type PromptBundle,
} from "./prompts.ts";
import { routeInquiry } from "./router.ts";
import {
  advanceToSketch,
  advanceToVerify,
  cancelMethodRun,
  executeStageStep,
  landMethodRun,
  makeFsMethodRunStore,
  makeMemoryBaseCommitPort,
  makeMemoryMethodRunStore,
  MethodRunStore,
  recordPersonAgreement,
  recordResearch,
  recordVerifierPass,
  requestAgreement,
  routeGroundInquiry,
  runFullMethodProgram,
  startMethodRun,
} from "./run.ts";
import { checkMethodRunInvariants, MethodRunRecord, wellFormedAgreement } from "./schema.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = resolve(here, "../../../..");

const assertRefusedRule = <A, E>(exit: Exit.Exit<A, E>, expectedRule: string): void => {
  assert.equal(Exit.isFailure(exit), true, `expected failure with rule ${expectedRule}`);
  if (Exit.isFailure(exit)) {
    const errOpt = Cause.findErrorOption(exit.cause);
    assert.equal(errOpt._tag, "Some", `expected typed error for ${expectedRule}`);
    if (errOpt._tag === "Some") {
      const err = errOpt.value as { _tag?: string; rule?: string };
      assert.equal(err._tag, "Refused");
      assert.equal(err.rule, expectedRule);
    }
  }
};

const loadRepoBundle = (): Promise<PromptBundle> =>
  Effect.runPromise(loadPromptBundle(repoRoot).pipe(Effect.provide(NodeFs)));

test("packages/daedalus/src/method has zero imports from packages/naive (EE-511)", () => {
  const IMPORT_SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g;
  const files = readdirSync(here).filter((f) => f.endsWith(".ts"));
  assert.ok(files.length >= 6);
  for (const file of files) {
    const text = readFileSync(join(here, file), "utf8");
    for (const m of text.matchAll(IMPORT_SPEC)) {
      const spec = m[1]!;
      assert.ok(!spec.includes("packages/naive") && !spec.includes("/naive/"), `${file} must not import packages/naive: ${spec}`);
    }
  }
});

test("DEFAULT_STAGE_BUDGETS validates cleanly and enforces 0 retries on agree (EE-448)", () => {
  assert.deepEqual(validateStageBudgets(DEFAULT_STAGE_BUDGETS), []);
  assert.equal(DEFAULT_STAGE_BUDGETS.agree.maxRetries, 0);
  assert.equal(DEFAULT_STAGE_BUDGETS.build.maxRetries, 3);
  assert.equal(DEFAULT_STAGE_BUDGETS.build.cancelOnTimeout, true);

  const badAgree: StageBudgetConfig = {
    ...DEFAULT_STAGE_BUDGETS,
    agree: { ...DEFAULT_STAGE_BUDGETS.agree, maxRetries: 1 },
  };
  const errors = validateStageBudgets(badAgree);
  assert.ok(errors.some((e) => e.includes("0 automatic retries on agree")));
});

test("routeInquiry implements EE-393 and closes MethodRun.tla uncontested.cfg", () => {
  const sel = routeInquiry({ question: "Which DB?", classifiedType: "selection", surveyPositions: 0 });
  assert.equal(sel.routedMethod, "standards-survey");
  assert.equal(sel.downgradedFromDisputation, false);

  const built = routeInquiry({ question: "How is a timer best built?", classifiedType: "implementation", surveyPositions: 0 });
  assert.equal(built.routedMethod, "implementation-research");

  const miss = routeInquiry({ question: "What is missing?", classifiedType: "missing", surveyPositions: 0 });
  assert.equal(miss.routedMethod, "gap-hunt");
  assert.equal(miss.downgradedFromDisputation, false);

  const uncontested0 = routeInquiry({ question: "A vs B?", classifiedType: "contested", surveyPositions: 0 });
  assert.equal(uncontested0.routedMethod, "standards-survey");
  assert.equal(uncontested0.downgradedFromDisputation, true);

  const uncontested1 = routeInquiry({ question: "A vs B?", classifiedType: "contested", surveyPositions: 1 });
  assert.equal(uncontested1.routedMethod, "standards-survey");
  assert.equal(uncontested1.downgradedFromDisputation, true);

  const contested2 = routeInquiry({ question: "A vs B?", classifiedType: "contested", surveyPositions: 2 });
  assert.equal(contested2.routedMethod, "scholastic-disputation");
  assert.equal(contested2.downgradedFromDisputation, false);
});

test("loadPromptBundle loads all shipped work instructions, verifies concept families in gap-hunt, and refuses drift (EE-413, EE-447)", async () => {
  const bundle = await loadRepoBundle();
  assert.equal(Object.keys(bundle.instructions).length, WORK_INSTRUCTION_SPECS.length);
  assert.deepEqual(findOrphanInstructions(WORK_INSTRUCTION_SPECS), []);

  for (const id of ["gap-hunt", "runtime-view", "master-design", "master-build", "state-machines-and-effect", "decision-record"]) {
    const entry = bundle.instructions[id];
    assert.ok(entry, `missing instruction ${id}`);
    assert.match(entry.version, /^[0-9a-f]{64}$/);
    assert.equal(entry.status, "in-force");
    assert.ok(entry.text.length > 50);
  }

  assert.equal(hasGapHuntConceptFamilies(bundle.instructions["gap-hunt"]!.text), true);

  const recomputed = computeBundleHash(Object.values(bundle.instructions), bundle.pstackVersion);
  assert.equal(recomputed, bundle.bundleHash);

  // Mid-run drift check (MethodRun.tla midrundrift.cfg)
  const driftedBundle: PromptBundle = {
    ...bundle,
    bundleHash: "0".repeat(64),
  };
  const driftExit = await Effect.runPromiseExit(
    resolvePinnedPrompt(driftedBundle, "gap-hunt", bundle.bundleHash),
  );
  assertRefusedRule(driftExit, "EE-413:pinned-instruction-drift");

  // Orphan instruction detection
  const orphanExit = await Effect.runPromiseExit(
    loadPromptBundle(repoRoot, {
      specs: [
        ...WORK_INSTRUCTION_SPECS,
        { id: "orphan-test", file: "gap-hunt.md", status: "in-force", extendsPstackPrinciple: "none", stages: [] },
      ],
    }).pipe(Effect.provide(NodeFs)),
  );
  assertRefusedRule(orphanExit, "EE-447:orphan-work-instruction");
});

test("runFullMethodProgram executes all 6 stages, preserves MethodRun.tla invariants, and persists one JSON per run (EE-369, EE-445)", async () => {
  const bundle = await loadRepoBundle();
  const basePort = makeMemoryBaseCommitPort({ mainSha: "abc1111" });
  const tempDir = mkdtempSync(join(tmpdir(), "daedalus-method-runs-"));

  try {
    const storeLayer = makeFsMethodRunStore(tempDir).pipe(Layer.provide(NodeFs));
    const layer = Layer.mergeAll(basePort.layer, storeLayer);

    const res = await Effect.runPromise(
      runFullMethodProgram({
        id: "run-happy-1",
        target: "daedalus-method-program",
        actor: "agent-spec",
        watchedPaths: ["docs/master/daedalus/build-method-program/README.md"],
        bundle,
        inquiry: {
          question: "What is missing in method-run?",
          classifiedType: "missing",
          surveyPositions: 0,
        },
        groundStep: (promptText) =>
          Effect.succeed({
            output: { hasConceptFamilies: hasGapHuntConceptFamilies(promptText) },
            tokensUsed: 1_200,
          }),
        sketchStep: () => Effect.succeed({ output: { sections: 13 }, tokensUsed: 2_400 }),
        researchStep: () => Effect.succeed([]),
        awaitAgreement: () =>
          Effect.succeed({
            agreementId: "EE-448",
            actor: "Torian",
            actorKind: "person",
            builder: "agentA",
            wsvFresh: true,
          }),
        buildStep: () => Effect.succeed({ output: { filesWritten: 8 }, tokensUsed: 5_000 }),
        verifyStep: () => Effect.succeed({ output: { verdict: "PASS", verifier: "agentB" }, tokensUsed: 1_800 }),
        shipStep: () => Effect.succeed({ output: { pr: 9999 }, tokensUsed: 300 }),
      }).pipe(Effect.provide(layer)),
    );

    assert.equal(res.run.stage, "done");
    assert.equal(res.route.routedMethod, "gap-hunt");
    assert.equal(res.outputs.ground.hasConceptFamilies, true);
    assert.equal(res.run.agreedByPerson, true);
    assert.equal(res.run.agreementId, "EE-448");
    assert.equal(res.run.builder, "agentA");
    assert.equal(res.run.verifier, "agentB");
    assert.deepEqual(checkMethodRunInvariants(res.run), []);

    // Verify per-run JSON file persisted on disk (EE-445)
    const files = readdirSync(tempDir);
    assert.deepEqual(files, ["run-happy-1.json"]);
    const loaded = await Effect.runPromise(
      Effect.flatMap(MethodRunStore, (s) => s.load("run-happy-1")).pipe(Effect.provide(storeLayer)),
    );
    assert.equal(Schema.decodeUnknownSync(MethodRunRecord)(loaded).stage, "done");
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("authority guards close skipagree.cfg, selfverify.cfg, target-claim conflicts, and EE-475 WSV gate", async () => {
  const bundle = await loadRepoBundle();
  const basePort = makeMemoryBaseCommitPort({ mainSha: "sha-base-1" });
  const layer = Layer.mergeAll(basePort.layer, makeMemoryMethodRunStore());

  assert.equal(wellFormedAgreement("EE-448"), true);
  assert.equal(wellFormedAgreement("cmsg_01TRojivaFzywKqAKrsycdv8Y179s9CnHEQ6f3bqWdhkTM"), true);
  assert.equal(wellFormedAgreement("agent-self-approved"), false);

  const runInAgree = await Effect.runPromise(
    Effect.gen(function* () {
      const r0 = yield* startMethodRun({
        id: "run-auth-1",
        target: "target-auth",
        actor: "agentA",
        watchedPaths: ["docs/master/daedalus/build-method-program/README.md"],
        bundle,
      });

      // Concurrent run on same target must be refused
      const dupExit = yield* Effect.exit(
        startMethodRun({
          id: "run-auth-dup",
          target: "target-auth",
          actor: "agentB",
          watchedPaths: [],
          bundle,
        }),
      );
      assertRefusedRule(dupExit, "MethodRun:target-claimed");

      const { run: r1 } = yield* routeGroundInquiry(r0, {
        question: "Pick standard",
        classifiedType: "selection",
        surveyPositions: 0,
        actor: "agentA",
      });
      const r2 = yield* advanceToSketch(r1, "agentA");
      return yield* requestAgreement(yield* recordResearch(r2, { findings: [], actor: "agentA" }), "agentA");
    }).pipe(Effect.provide(layer)),
  );

  // Agent trying to agree is refused (skipagree.cfg)
  const agentAgreeExit = await Effect.runPromiseExit(
    recordPersonAgreement(runInAgree, {
      agreementId: "EE-448",
      actor: "agentA",
      actorKind: "agent",
      builder: "agentA",
    }).pipe(Effect.provide(layer)),
  );
  assertRefusedRule(agentAgreeExit, "MethodRun:person-only-agree");

  // Malformed agreement id is refused
  const malformedExit = await Effect.runPromiseExit(
    recordPersonAgreement(runInAgree, {
      agreementId: "not-an-id",
      actor: "Torian",
      actorKind: "person",
      builder: "agentA",
    }).pipe(Effect.provide(layer)),
  );
  assertRefusedRule(malformedExit, "MethodRun:malformed-agreement");

  // Stale/missing WSV verdict refuses feature build entry (EE-475)
  const wsvExit = await Effect.runPromiseExit(
    recordPersonAgreement(runInAgree, {
      agreementId: "EE-448",
      actor: "Torian",
      actorKind: "person",
      builder: "agentA",
      wsvFresh: false,
    }).pipe(Effect.provide(layer)),
  );
  assertRefusedRule(wsvExit, "EE-475:wsv-required");

  // Valid person agreement -> build -> verify
  const runInVerify = await Effect.runPromise(
    Effect.gen(function* () {
      const rBuild = yield* recordPersonAgreement(runInAgree, {
        agreementId: "EE-448",
        actor: "Torian",
        actorKind: "person",
        builder: "agentA",
        wsvFresh: true,
      });
      return yield* advanceToVerify(rBuild, "agentA");
    }).pipe(Effect.provide(layer)),
  );

  // Builder attempting self-verification is refused (selfverify.cfg)
  const selfVerifyExit = await Effect.runPromiseExit(
    recordVerifierPass(runInVerify, { verifier: "agentA" }).pipe(Effect.provide(layer)),
  );
  assertRefusedRule(selfVerifyExit, "MethodRun:independent-verifier");

  // Cancel moves live stage to absorbing cancelled
  const cancelled = await Effect.runPromise(
    cancelMethodRun(runInVerify, { actor: "Torian", reason: "superseded" }).pipe(Effect.provide(layer)),
  );
  assert.equal(cancelled.stage, "cancelled");
});

test("executeStageStep enforces retries, 0-retry on agree, timeouts with cancel, and token ceilings (EE-448)", async () => {
  const bundle = await loadRepoBundle();
  const basePort = makeMemoryBaseCommitPort({ mainSha: "sha-budget-1" });
  const layer = Layer.mergeAll(basePort.layer, makeMemoryMethodRunStore());

  // 1. Retries succeed on 3rd attempt (within maxRetries = 3)
  let attempts = 0;
  const retryResult = await Effect.runPromise(
    Effect.gen(function* () {
      const r0 = yield* startMethodRun({
        id: "run-retry-1",
        target: "target-retry",
        actor: "agentA",
        watchedPaths: [],
        bundle,
      });
      return yield* executeStageStep(r0, {
        stage: "ground",
        engine: "code",
        actor: "agentA",
        instructionId: "gap-hunt",
        bundle,
        step: (_text, attempt) => {
          attempts = attempt;
          if (attempt < 3) {
            return Effect.fail(new CannotRun({ message: `transient error on attempt ${attempt}` }));
          }
          return Effect.succeed({ output: "ok-on-3", tokensUsed: 500 });
        },
      });
    }).pipe(Effect.provide(layer)),
  );
  assert.equal(attempts, 3);
  assert.equal(retryResult.output, "ok-on-3");

  // 2. Token budget overflow fails closed with EE-448:token-budget
  const tightBudgets: StageBudgetConfig = {
    ...DEFAULT_STAGE_BUDGETS,
    ground: { ...DEFAULT_STAGE_BUDGETS.ground, maxTokens: 1_000 },
  };
  const tokenExit = await Effect.runPromiseExit(
    Effect.gen(function* () {
      const r0 = yield* startMethodRun({
        id: "run-token-1",
        target: "target-token",
        actor: "agentA",
        watchedPaths: [],
        bundle,
        budgets: tightBudgets,
      });
      return yield* executeStageStep(r0, {
        stage: "ground",
        engine: "generate",
        actor: "agentA",
        instructionId: "gap-hunt",
        bundle,
        budgets: tightBudgets,
        step: () => Effect.succeed({ output: "too-big", tokensUsed: 1_500 }),
      });
    }).pipe(Effect.provide(layer)),
  );
  assertRefusedRule(tokenExit, "EE-448:token-budget");

  // 3. Stage timeout cancels the run cleanly with EE-448:stage-timeout
  const fastTimeoutBudgets: StageBudgetConfig = {
    ...DEFAULT_STAGE_BUDGETS,
    ground: { ...DEFAULT_STAGE_BUDGETS.ground, timeoutMs: 25, maxRetries: 0, cancelOnTimeout: true },
  };
  const timeoutExit = await Effect.runPromiseExit(
    Effect.gen(function* () {
      const r0 = yield* startMethodRun({
        id: "run-timeout-1",
        target: "target-timeout",
        actor: "agentA",
        watchedPaths: [],
        bundle,
        budgets: fastTimeoutBudgets,
      });
      return yield* executeStageStep(r0, {
        stage: "ground",
        engine: "code",
        actor: "agentA",
        instructionId: "gap-hunt",
        bundle,
        budgets: fastTimeoutBudgets,
        step: () => Effect.sleep(Duration.millis(120)).pipe(Effect.as({ output: "late", tokensUsed: 10 })),
      });
    }).pipe(Effect.provide(layer)),
  );
  assertRefusedRule(timeoutExit, "EE-448:stage-timeout");
});

test("EE-448 stale-base invalidation rejects runs when base commit modifies watched views before agree or ship", async () => {
  const bundle = await loadRepoBundle();
  const basePort = makeMemoryBaseCommitPort({ mainSha: "sha-initial-001" });
  const storeLayer = makeMemoryMethodRunStore();
  const layer = Layer.mergeAll(basePort.layer, storeLayer);

  const watched = ["docs/master/daedalus/build-method-program/README.md", "docs/decisions/EE-448.json"];

  // Unwatched path change does NOT invalidate
  const rSketch = await Effect.runPromise(
    Effect.gen(function* () {
      const r0 = yield* startMethodRun({
        id: "run-stale-1",
        target: "target-stale-1",
        actor: "agentA",
        watchedPaths: watched,
        bundle,
      });
      return yield* recordResearch(yield* advanceToSketch(r0, "agentA"), { findings: [], actor: "agentA" });
    }).pipe(Effect.provide(layer)),
  );
  basePort.advanceMainSha("sha-unwatched-002", ["README.md"]);
  const rAgree = await Effect.runPromise(requestAgreement(rSketch, "agentA").pipe(Effect.provide(layer)));
  assert.equal(rAgree.stage, "agree");

  // Watched view changes on main mid-run before ship -> fails closed with EE-448:stale-base
  const rShip = await Effect.runPromise(
    Effect.gen(function* () {
      const rBuild = yield* recordPersonAgreement(rAgree, {
        agreementId: "EE-448",
        actor: "Torian",
        actorKind: "person",
        builder: "agentA",
      });
      const rVerify = yield* advanceToVerify(rBuild, "agentA");
      return yield* recordVerifierPass(rVerify, { verifier: "agentB" });
    }).pipe(Effect.provide(layer)),
  );

  // Deliberate break: advance main SHA and touch a watched spec file mid-run
  basePort.advanceMainSha("sha-stale-003", ["docs/master/daedalus/build-method-program/README.md"]);
  const staleExit = await Effect.runPromiseExit(landMethodRun(rShip, "agentA").pipe(Effect.provide(layer)));
  assertRefusedRule(staleExit, "EE-448:stale-base");

  // Persisted run must be marked failed
  const saved = await Effect.runPromise(
    Effect.flatMap(MethodRunStore, (s) => s.load("run-stale-1")).pipe(Effect.provide(layer)),
  );
  assert.equal(saved.stage, "failed");
  assert.ok(saved.events.some((e) => e.type === "failed" && e.detail?.includes("sha-stale-003")));
});
