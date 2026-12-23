// Six-stage Daedalus build method as a typed Effect program (D14, EE-369, EE-445, EE-448, EE-475).
// Imports only Effect and packages/effect-core; zero packages/naive imports.
import { join } from "node:path";
import { Clock, Context, Duration, Effect, Layer, Option, Ref, Schedule, Schema } from "effect";
import { CannotRun, NotFound, Refused, type IoError, type ParseError } from "../../../effect-core/src/errors.ts";
import { readJson, VentureFs, writeJson } from "../../../effect-core/src/fs.ts";
import { NaiveProcess, runProcess } from "../../../effect-core/src/process.ts";
import { DEFAULT_STAGE_BUDGETS, validateStageBudgets, type StageBudgetConfig } from "./config.ts";
import type { Finding } from "../research/practice.ts";
import { resolvePinnedPrompt, type PromptBundle } from "./prompts.ts";
import { routeInquiry, type InquiryRouteDecision } from "./router.ts";
import {
  checkMethodRunInvariants,
  isLiveStage,
  MethodRunRecord,
  wellFormedAgreement,
  type ActorKind,
  type LiveMethodStage,
  type MethodRunEvent,
  type MethodRunEventType,
  type QuestionType,
  type ResearchState,
  type StepEngine,
} from "./schema.ts";

/** Driven port reading current main commit SHA and changed paths since a base commit (EE-448). */
export interface BaseCommitPortService {
  readonly currentMainSha: () => Effect.Effect<string, CannotRun>;
  readonly changedPathsSince: (baseSha: string, currentSha: string) => Effect.Effect<readonly string[], CannotRun>;
}

export class BaseCommitPort extends Context.Service<BaseCommitPort, BaseCommitPortService>()(
  "daedalus/BaseCommitPort",
) {}

/** In-memory BaseCommitPort for deterministic tests and deliberate-break proofs. */
export function makeMemoryBaseCommitPort(initial: {
  mainSha: string;
  changedByPair?: Record<string, readonly string[]>;
}): {
  readonly layer: Layer.Layer<BaseCommitPort>;
  readonly advanceMainSha: (nextSha: string, changedPaths?: readonly string[]) => void;
} {
  let currentSha = initial.mainSha;
  const changed = new Map<string, readonly string[]>(Object.entries(initial.changedByPair ?? {}));

  const layer = Layer.succeed(BaseCommitPort, {
    currentMainSha: () => Effect.succeed(currentSha),
    changedPathsSince: (baseSha, headSha) => {
      if (baseSha === headSha) return Effect.succeed([]);
      return Effect.succeed(changed.get(`${baseSha}..${headSha}`) ?? []);
    },
  });

  return {
    layer,
    advanceMainSha: (nextSha, changedPaths = []) => {
      const prev = currentSha;
      currentSha = nextSha;
      changed.set(`${prev}..${nextSha}`, changedPaths);
      changed.set(`${initial.mainSha}..${nextSha}`, changedPaths);
    },
  };
}

/** Real git BaseCommitPort backed by NaiveProcess from packages/effect-core. */
export function makeGitBaseCommitPort(
  repoRoot: string,
  mainRef = "HEAD",
): Layer.Layer<BaseCommitPort, never, "naive/NaiveProcess"> {
  return Layer.effect(
    BaseCommitPort,
    Effect.gen(function* () {
      const proc = yield* NaiveProcess;
      const runGit = (args: readonly string[]) =>
        runProcess({ feature: "daedalus-method-base-commit", command: "git", args, cwd: repoRoot }).pipe(
          Effect.provideService(NaiveProcess, proc),
          Effect.mapError((err) =>
            err._tag === "CannotRun" ? err : new CannotRun({ message: err.message }),
          ),
        );

      return {
        currentMainSha: () =>
          runGit(["rev-parse", mainRef]).pipe(
            Effect.flatMap((res) =>
              res.status === 0
                ? Effect.succeed(res.stdout.trim())
                : Effect.fail(new CannotRun({ message: `git rev-parse ${mainRef} failed: ${res.stderr.trim()}` })),
            ),
          ),
        changedPathsSince: (baseSha, currentSha) => {
          if (baseSha === currentSha) return Effect.succeed([]);
          return runGit(["diff", "--name-only", `${baseSha}..${currentSha}`]).pipe(
            Effect.flatMap((res) =>
              res.status === 0
                ? Effect.succeed(
                    res.stdout
                      .split("\n")
                      .map((line) => line.trim())
                      .filter((line) => line.length > 0),
                  )
                : Effect.fail(new CannotRun({ message: `git diff --name-only failed: ${res.stderr.trim()}` })),
            ),
          );
        },
      };
    }),
  );
}

/** Driven port storing one append-only JSON file per method-run (EE-445). */
export interface MethodRunStoreService {
  readonly load: (id: string) => Effect.Effect<MethodRunRecord, IoError | ParseError | NotFound>;
  readonly save: (record: MethodRunRecord) => Effect.Effect<void, IoError>;
  readonly list: () => Effect.Effect<readonly MethodRunRecord[], IoError | ParseError | NotFound>;
}

export class MethodRunStore extends Context.Service<MethodRunStore, MethodRunStoreService>()(
  "daedalus/MethodRunStore",
) {}

/** In-memory MethodRunStore for unit tests. */
export function makeMemoryMethodRunStore(): Layer.Layer<MethodRunStore> {
  const map = new Map<string, MethodRunRecord>();
  return Layer.succeed(MethodRunStore, {
    load: (id) => {
      const found = map.get(id);
      return found ? Effect.succeed(found) : Effect.fail(new NotFound({ what: `method-run ${id}` }));
    },
    save: (record) =>
      Effect.sync(() => {
        map.set(record.id, record);
      }),
    list: () => Effect.sync(() => Array.from(map.values())),
  });
}

/** Filesystem-backed MethodRunStore: one JSON file per run in a dedicated folder (EE-445). */
export function makeFsMethodRunStore(runsDir: string): Layer.Layer<MethodRunStore, never, "naive/VentureFs"> {
  const decode = Schema.decodeUnknownSync(MethodRunRecord);
  return Layer.effect(
    MethodRunStore,
    Effect.gen(function* () {
      const fs = yield* VentureFs;
      const runFs = <A, E>(eff: Effect.Effect<A, E, "naive/VentureFs">) => eff.pipe(Effect.provideService(VentureFs, fs));
      const pathFor = (id: string) => join(runsDir, `${id}.json`);

      return {
        load: (id) =>
          runFs(
            Effect.gen(function* () {
              const filePath = pathFor(id);
              const exists = yield* fs.exists(filePath);
              if (!exists) return yield* Effect.fail(new NotFound({ what: `method-run ${id}`, path: filePath }));
              const raw = yield* readJson(filePath);
              return decode(raw);
            }),
          ),
        save: (record) => runFs(writeJson(pathFor(record.id), record)),
        list: () =>
          runFs(
            Effect.gen(function* () {
              const exists = yield* fs.exists(runsDir);
              if (!exists) return [];
              const entries = yield* fs.list(runsDir);
              const out: MethodRunRecord[] = [];
              for (const entry of entries) {
                if (!entry.endsWith(".json")) continue;
                const raw = yield* readJson(join(runsDir, entry));
                out.push(decode(raw));
              }
              return out;
            }),
          ),
      };
    }),
  );
}

const nowIso = (): Effect.Effect<string> =>
  Clock.currentTimeMillis.pipe(Effect.map((ms) => new Date(ms).toISOString()));

const appendEvent = (
  run: MethodRunRecord,
  event: Omit<MethodRunEvent, "at" | "pinnedInstructionHash">,
  next?: Partial<MethodRunRecord>,
): Effect.Effect<MethodRunRecord> =>
  nowIso().pipe(
    Effect.map((at) => {
      const fullEvent: MethodRunEvent = {
        ...event,
        at,
        pinnedInstructionHash: run.pinnedInstructionHash,
      };
      return {
        ...run,
        ...next,
        updatedAt: at,
        events: [...run.events, fullEvent],
      };
    }),
  );

const persistRun = (
  record: MethodRunRecord,
): Effect.Effect<MethodRunRecord, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    const violations = checkMethodRunInvariants(record);
    if (violations.length > 0) {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun.tla:invariant",
          message: violations.join("; "),
        }),
      );
    }
    const store = yield* MethodRunStore;
    yield* store.save(record);
    return record;
  });

/**
 * EE-448 stale-base check: verifies whether main moved since run start and touched any watched
 * view or decision path (or moved at all when watchedPaths is empty). Fails closed and marks
 * the run failed when stale.
 */
export const checkStaleBase = (
  run: MethodRunRecord,
  actor = "system",
): Effect.Effect<MethodRunRecord, CannotRun | IoError | Refused, BaseCommitPort | MethodRunStore> =>
  Effect.gen(function* () {
    const basePort = yield* BaseCommitPort;
    const currentSha = yield* basePort.currentMainSha();
    if (currentSha === run.baseSha) {
      return run;
    }

    const changedPaths = yield* basePort.changedPathsSince(run.baseSha, currentSha);
    const watchedSet = new Set(run.watchedPaths);
    const conflicting =
      watchedSet.size === 0 ? changedPaths : changedPaths.filter((p) => watchedSet.has(p));

    const isStale = watchedSet.size === 0 || conflicting.length > 0;
    if (!isStale) {
      return run;
    }

    const detail =
      conflicting.length > 0
        ? `Base commit moved from ${run.baseSha} to ${currentSha} and modified watched path(s): ${conflicting.join(", ")}`
        : `Base commit moved from ${run.baseSha} to ${currentSha} before run completion`;

    const failedRun = yield* appendEvent(
      run,
      {
        type: "failed",
        stage: "failed",
        actor,
        detail,
      },
      { stage: "failed" },
    );
    yield* persistRun(failedRun);

    return yield* Effect.fail(
      new Refused({
        rule: "EE-448:stale-base",
        message: detail,
        hint: "Refresh specs against the latest main commit and start a new method-run.",
      }),
    );
  });

/** Starts a new method-run in ground, pinning baseSha, work instructions, and pstack version. */
export const startMethodRun = (input: {
  readonly id: string;
  readonly target: string;
  readonly actor: string;
  readonly watchedPaths: readonly string[];
  readonly bundle: PromptBundle;
  readonly budgets?: StageBudgetConfig;
}): Effect.Effect<MethodRunRecord, CannotRun | IoError | NotFound | ParseError | Refused, BaseCommitPort | MethodRunStore> =>
  Effect.gen(function* () {
    const budgets = input.budgets ?? DEFAULT_STAGE_BUDGETS;
    const budgetErrors = validateStageBudgets(budgets);
    if (budgetErrors.length > 0) {
      return yield* Effect.fail(
        new Refused({
          rule: "EE-448:invalid-budgets",
          message: budgetErrors.join("; "),
        }),
      );
    }

    const store = yield* MethodRunStore;
    const existing = yield* store.list();
    const conflict = existing.find((r) => r.target === input.target && isLiveStage(r.stage));
    if (conflict) {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:target-claimed",
          message: `Target ${input.target} is already held by live method-run ${conflict.id} in stage ${conflict.stage}`,
        }),
      );
    }

    const basePort = yield* BaseCommitPort;
    const baseSha = yield* basePort.currentMainSha();
    const at = yield* nowIso();

    const pinnedInstructions: Record<string, string> = {};
    for (const [id, entry] of Object.entries(input.bundle.instructions)) {
      pinnedInstructions[id] = entry.version;
    }

    const record: MethodRunRecord = {
      id: input.id,
      target: input.target,
      stage: "ground",
      baseSha,
      watchedPaths: [...input.watchedPaths],
      pinnedInstructionHash: input.bundle.bundleHash,
      pinnedPstackVersion: input.bundle.pstackVersion,
      pinnedInstructions,
      surveyPositions: 0,
      methodUsed: null,
      research: "none",
      researchCovers: false,
      agreedByPerson: false,
      tokensUsedByStage: {},
      startedAt: at,
      updatedAt: at,
      events: [
        {
          at,
          type: "started",
          stage: "ground",
          actor: input.actor,
          pinnedInstructionHash: input.bundle.bundleHash,
          detail: `Pinned baseSha=${baseSha}, pstack=${input.bundle.pstackVersion}`,
        },
      ],
    };

    return yield* persistRun(record);
  });

/** Routes an inquiry question inside ground using the pure EE-393 router. */
export const routeGroundInquiry = (
  run: MethodRunRecord,
  input: {
    readonly question: string;
    readonly classifiedType: QuestionType;
    readonly surveyPositions: number;
    readonly actor: string;
  },
): Effect.Effect<{ readonly run: MethodRunRecord; readonly decision: InquiryRouteDecision }, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "ground") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `routeGroundInquiry requires stage ground (current stage: ${run.stage})`,
        }),
      );
    }

    const decision = routeInquiry({
      question: input.question,
      classifiedType: input.classifiedType,
      surveyPositions: input.surveyPositions,
    });

    const updated = yield* appendEvent(
      run,
      {
        type: "routed",
        stage: "ground",
        actor: input.actor,
        detail: `${decision.classifiedType} -> ${decision.routedMethod} (${decision.reason})`,
      },
      {
        surveyPositions: decision.surveyPositions,
        methodUsed: decision.routedMethod,
      },
    );

    const saved = yield* persistRun(updated);
    return { run: saved, decision };
  });

export interface StageStepResult<A> {
  readonly output: A;
  readonly tokensUsed: number;
  readonly detail?: string;
}

/**
 * Executes one typed stage step with:
 * - stage-match enforcement
 * - pinned instruction verification (MethodRun.tla PinnedInstructionsImmutable)
 * - per-stage token ceiling enforcement (EE-448)
 * - per-stage retry policy (0 retries on agree/person, configurable retries on code/judge/generate)
 * - per-stage timeout with explicit cancel on timeout (EE-448)
 */
export const executeStageStep = <A, E>(
  run: MethodRunRecord,
  options: {
    readonly stage: LiveMethodStage;
    readonly engine: StepEngine;
    readonly actor: string;
    readonly instructionId: string;
    readonly bundle: PromptBundle;
    readonly budgets?: StageBudgetConfig;
    readonly step: (instructionText: string, attempt: number) => Effect.Effect<StageStepResult<A>, E>;
  },
): Effect.Effect<{ readonly run: MethodRunRecord; readonly output: A }, E | IoError | NotFound | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== options.stage) {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `Cannot run ${options.stage} step while run is in stage ${run.stage}`,
        }),
      );
    }

    const budgets = options.budgets ?? DEFAULT_STAGE_BUDGETS;
    const budgetErrors = validateStageBudgets(budgets);
    if (budgetErrors.length > 0) {
      return yield* Effect.fail(
        new Refused({
          rule: "EE-448:invalid-budgets",
          message: budgetErrors.join("; "),
        }),
      );
    }
    const budget = budgets[options.stage];

    const expectedVersion = run.pinnedInstructions[options.instructionId];
    const prompt = yield* resolvePinnedPrompt(
      options.bundle,
      options.instructionId,
      run.pinnedInstructionHash,
      expectedVersion,
    );

    const startedMs = yield* Clock.currentTimeMillis;
    const attemptsRef = yield* Ref.make(0);

    const runOneAttempt = Ref.updateAndGet(attemptsRef, (n) => n + 1).pipe(
      Effect.flatMap((attempt) => options.step(prompt.text, attempt)),
    );

    const retriesAllowed = options.engine === "person" || options.stage === "agree" ? 0 : budget.maxRetries;
    const retried =
      retriesAllowed > 0
        ? Effect.retry(runOneAttempt, Schedule.recurs(retriesAllowed))
        : runOneAttempt;

    const timed = yield* Effect.timeoutOption(retried, Duration.millis(budget.timeoutMs));

    if (Option.isNone(timed)) {
      const elapsed = (yield* Clock.currentTimeMillis) - startedMs;
      const terminalStage = budget.cancelOnTimeout ? "cancelled" : "failed";
      const eventType: MethodRunEventType = budget.cancelOnTimeout ? "cancelled" : "failed";
      const nextRun = yield* appendEvent(
        run,
        {
          type: eventType,
          stage: terminalStage,
          actor: options.actor,
          durationMs: elapsed,
          detail: `Stage ${options.stage} timed out after ${budget.timeoutMs}ms`,
        },
        { stage: terminalStage },
      );
      yield* persistRun(nextRun);
      return yield* Effect.fail(
        new Refused({
          rule: "EE-448:stage-timeout",
          message: `Stage ${options.stage} exceeded timeout of ${budget.timeoutMs}ms and was ${terminalStage}`,
        }),
      );
    }

    const result = timed.value;
    const priorTokens = run.tokensUsedByStage[options.stage] ?? 0;
    const totalTokens = priorTokens + result.tokensUsed;

    if (totalTokens > budget.maxTokens) {
      const elapsed = (yield* Clock.currentTimeMillis) - startedMs;
      const failedRun = yield* appendEvent(
        run,
        {
          type: "failed",
          stage: "failed",
          actor: options.actor,
          durationMs: elapsed,
          tokensUsed: result.tokensUsed,
          detail: `Stage ${options.stage} token usage ${totalTokens} exceeded ceiling ${budget.maxTokens}`,
        },
        {
          stage: "failed",
          tokensUsedByStage: { ...run.tokensUsedByStage, [options.stage]: totalTokens },
        },
      );
      yield* persistRun(failedRun);
      return yield* Effect.fail(
        new Refused({
          rule: "EE-448:token-budget",
          message: `Stage ${options.stage} used ${totalTokens} tokens, exceeding ceiling ${budget.maxTokens}`,
        }),
      );
    }

    const elapsed = (yield* Clock.currentTimeMillis) - startedMs;
    const updated = yield* appendEvent(
      run,
      {
        type: "step-done",
        stage: options.stage,
        actor: options.actor,
        durationMs: elapsed,
        tokensUsed: result.tokensUsed,
        detail: result.detail ?? `instruction=${options.instructionId} engine=${options.engine}`,
      },
      {
        tokensUsedByStage: { ...run.tokensUsedByStage, [options.stage]: totalTokens },
        // A step that writes the sketch leaves its research behind (MethodRun.tla SketchChanges).
        ...(options.stage === "sketch" ? { researchCovers: false } : {}),
      },
    );

    const saved = yield* persistRun(updated);
    return { run: saved, output: result.output };
  });

/** Advances ground -> sketch. */
export const advanceToSketch = (
  run: MethodRunRecord,
  actor: string,
): Effect.Effect<MethodRunRecord, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "ground") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `advanceToSketch requires stage ground (current stage: ${run.stage})`,
        }),
      );
    }
    const updated = yield* appendEvent(
      run,
      { type: "step-done", stage: "sketch", actor, detail: "ground -> sketch" },
      { stage: "sketch" },
    );
    return yield* persistRun(updated);
  });

/** What a view's findings leave open: an experiment first, because only running it shows whether the practice is kept. Pure. */
export function researchStateOf(findings: readonly Finding[]): ResearchState {
  if (findings.some((f) => f.rule === "experiment-open")) return "experiment";
  return findings.length > 0 ? "broken" : "clean";
}

/** Records what the target's research found on the sketch as it stands (EE-517). */
export const recordResearch = (
  run: MethodRunRecord,
  input: { readonly findings: readonly Finding[]; readonly actor: string },
): Effect.Effect<MethodRunRecord, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "sketch") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `recordResearch requires stage sketch (current stage: ${run.stage})`,
        }),
      );
    }
    const research = researchStateOf(input.findings);
    const updated = yield* appendEvent(
      run,
      { type: "researched", stage: "sketch", actor: input.actor, detail: [research, ...input.findings.map((f) => f.message)].join("; ") },
      { research, researchCovers: true },
    );
    return yield* persistRun(updated);
  });

/** Why a sketch may not go to a person yet, or null. One reason per bug config of MethodRun.tla. Pure. */
export function researchRefusal(run: MethodRunRecord): string | null {
  if (run.research === "none") return "nobody has researched how the sketch is best built";
  if (!run.researchCovers) return "the sketch changed after its research";
  if (run.research === "experiment") return "an experiment the research asked for has not been run";
  if (run.research === "broken") return "the research found something with no designed answer";
  return null;
}

/** Checks the EE-517 research guard and the EE-448 stale-base guard, then suspends sketch -> agree waiting on a person. */
export const requestAgreement = (
  run: MethodRunRecord,
  actor: string,
): Effect.Effect<MethodRunRecord, CannotRun | IoError | Refused, BaseCommitPort | MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "sketch") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `requestAgreement requires stage sketch (current stage: ${run.stage})`,
        }),
      );
    }
    const refusal = researchRefusal(run);
    if (refusal !== null) {
      return yield* Effect.fail(new Refused({ rule: "EE-517:research-before-agreement", message: `A person is not asked yet: ${refusal}` }));
    }
    const fresh = yield* checkStaleBase(run, actor);
    const updated = yield* appendEvent(
      fresh,
      { type: "waiting-person", stage: "agree", actor, detail: "Suspended in agree waiting for person-agree" },
      { stage: "agree" },
    );
    return yield* persistRun(updated);
  });

/**
 * Records person agreement and transitions agree -> build.
 * Enforces BuildRequiresPersonAgreement (person only + wellFormedAgreement), EE-448 stale-base,
 * and optional EE-475 fresh whole-system verification verdict.
 */
export const recordPersonAgreement = (
  run: MethodRunRecord,
  input: {
    readonly agreementId: string;
    readonly actor: string;
    readonly actorKind: ActorKind;
    readonly builder: string;
    readonly wsvFresh?: boolean;
  },
): Effect.Effect<MethodRunRecord, CannotRun | IoError | Refused, BaseCommitPort | MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "agree") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `recordPersonAgreement requires stage agree (current stage: ${run.stage})`,
        }),
      );
    }
    if (input.actorKind !== "person") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:person-only-agree",
          message: `Only a person may fire person-agree (attempted by actorKind=${input.actorKind})`,
        }),
      );
    }
    if (!wellFormedAgreement(input.agreementId)) {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:malformed-agreement",
          message: `Agreement id "${input.agreementId}" must be an EE-NNN decision id or cmsg_ message id`,
        }),
      );
    }
    if (input.wsvFresh === false) {
      return yield* Effect.fail(
        new Refused({
          rule: "EE-475:wsv-required",
          message: "Feature build entry requires a passing, fresh whole-system verification verdict",
        }),
      );
    }

    const fresh = yield* checkStaleBase(run, input.actor);
    const updated = yield* appendEvent(
      fresh,
      {
        type: "agreed",
        stage: "build",
        actor: input.actor,
        detail: `Agreed via ${input.agreementId}; builder=${input.builder}`,
      },
      {
        stage: "build",
        agreedByPerson: true,
        agreementId: input.agreementId,
        builder: input.builder,
      },
    );
    return yield* persistRun(updated);
  });

/** Advances build -> verify. */
export const advanceToVerify = (
  run: MethodRunRecord,
  actor: string,
): Effect.Effect<MethodRunRecord, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "build") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `advanceToVerify requires stage build (current stage: ${run.stage})`,
        }),
      );
    }
    const updated = yield* appendEvent(
      run,
      { type: "step-done", stage: "verify", actor, detail: "build -> verify" },
      { stage: "verify" },
    );
    return yield* persistRun(updated);
  });

/**
 * Records an independent verifier's pass and transitions verify -> ship.
 * Enforces IndependentVerifier (MethodRun.tla): verifier must be distinct from builder.
 */
export const recordVerifierPass = (
  run: MethodRunRecord,
  input: {
    readonly verifier: string;
    readonly detail?: string;
  },
): Effect.Effect<MethodRunRecord, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "verify") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `recordVerifierPass requires stage verify (current stage: ${run.stage})`,
        }),
      );
    }
    if (!input.verifier || input.verifier === "none" || input.verifier === run.builder) {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:independent-verifier",
          message: `Verifier "${input.verifier}" must be independent from builder "${run.builder ?? "none"}"`,
        }),
      );
    }
    const updated = yield* appendEvent(
      run,
      {
        type: "verified",
        stage: "ship",
        actor: input.verifier,
        detail: input.detail ?? `Independent verifier ${input.verifier} passed`,
      },
      {
        stage: "ship",
        verifier: input.verifier,
      },
    );
    return yield* persistRun(updated);
  });

/** Checks EE-448 stale-base guard and lands ship -> done. */
export const landMethodRun = (
  run: MethodRunRecord,
  actor: string,
): Effect.Effect<MethodRunRecord, CannotRun | IoError | Refused, BaseCommitPort | MethodRunStore> =>
  Effect.gen(function* () {
    if (run.stage !== "ship") {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:stage-order",
          message: `landMethodRun requires stage ship (current stage: ${run.stage})`,
        }),
      );
    }
    const fresh = yield* checkStaleBase(run, actor);
    const updated = yield* appendEvent(
      fresh,
      { type: "landed", stage: "done", actor, detail: "Merged on main" },
      { stage: "done" },
    );
    return yield* persistRun(updated);
  });

/** Cancels any live method-run, moving it to absorbing cancelled. */
export const cancelMethodRun = (
  run: MethodRunRecord,
  input: { readonly actor: string; readonly reason: string },
): Effect.Effect<MethodRunRecord, IoError | Refused, MethodRunStore> =>
  Effect.gen(function* () {
    if (!isLiveStage(run.stage)) {
      return yield* Effect.fail(
        new Refused({
          rule: "MethodRun:terminal-stage",
          message: `Cannot cancel method-run already in terminal stage ${run.stage}`,
        }),
      );
    }
    const updated = yield* appendEvent(
      run,
      { type: "cancelled", stage: "cancelled", actor: input.actor, detail: input.reason },
      { stage: "cancelled" },
    );
    return yield* persistRun(updated);
  });

export interface FullMethodProgramInput<G, S, B, V, L> {
  readonly id: string;
  readonly target: string;
  readonly actor: string;
  readonly watchedPaths: readonly string[];
  readonly bundle: PromptBundle;
  readonly budgets?: StageBudgetConfig;
  readonly inquiry: {
    readonly question: string;
    readonly classifiedType: QuestionType;
    readonly surveyPositions: number;
  };
  readonly groundStep: (promptText: string, attempt: number) => Effect.Effect<StageStepResult<G>, CannotRun | Refused>;
  readonly sketchStep: (promptText: string, attempt: number) => Effect.Effect<StageStepResult<S>, CannotRun | Refused>;
  /** Runs the target's practices against our code and returns every finding (EE-517). */
  readonly researchStep: (run: MethodRunRecord) => Effect.Effect<readonly Finding[], CannotRun | Refused>;
  readonly awaitAgreement: (run: MethodRunRecord) => Effect.Effect<{
    readonly agreementId: string;
    readonly actor: string;
    readonly actorKind: ActorKind;
    readonly builder: string;
    readonly wsvFresh?: boolean;
  }, CannotRun | Refused>;
  readonly buildStep: (promptText: string, attempt: number) => Effect.Effect<StageStepResult<B>, CannotRun | Refused>;
  readonly verifyStep: (promptText: string, attempt: number) => Effect.Effect<StageStepResult<{ readonly verdict: V; readonly verifier: string }>, CannotRun | Refused>;
  readonly shipStep: (promptText: string, attempt: number) => Effect.Effect<StageStepResult<L>, CannotRun | Refused>;
}

/**
 * Composes all six build-method stages (ground -> sketch -> agree -> build -> verify -> ship -> done)
 * into one typed Effect program with pinned prompts, retries, timeouts, token budgets, and EE-448 stale-base checks.
 */
export const runFullMethodProgram = <G, S, B, V, L>(
  input: FullMethodProgramInput<G, S, B, V, L>,
): Effect.Effect<
  {
    readonly run: MethodRunRecord;
    readonly route: InquiryRouteDecision;
    readonly outputs: {
      readonly ground: G;
      readonly sketch: S;
      readonly build: B;
      readonly verify: V;
      readonly ship: L;
    };
  },
  CannotRun | IoError | NotFound | ParseError | Refused,
  BaseCommitPort | MethodRunStore
> =>
  Effect.gen(function* () {
    let run = yield* startMethodRun({
      id: input.id,
      target: input.target,
      actor: input.actor,
      watchedPaths: input.watchedPaths,
      bundle: input.bundle,
      budgets: input.budgets,
    });

    const routed = yield* routeGroundInquiry(run, {
      ...input.inquiry,
      actor: input.actor,
    });
    run = routed.run;

    const groundRes = yield* executeStageStep(run, {
      stage: "ground",
      engine: "generate",
      actor: input.actor,
      instructionId: "gap-hunt",
      bundle: input.bundle,
      budgets: input.budgets,
      step: input.groundStep,
    });
    run = yield* advanceToSketch(groundRes.run, input.actor);

    const sketchRes = yield* executeStageStep(run, {
      stage: "sketch",
      engine: "generate",
      actor: input.actor,
      instructionId: "master-design",
      bundle: input.bundle,
      budgets: input.budgets,
      step: input.sketchStep,
    });
    run = yield* recordResearch(sketchRes.run, { findings: yield* input.researchStep(sketchRes.run), actor: input.actor });
    run = yield* requestAgreement(run, input.actor);

    const agreement = yield* input.awaitAgreement(run);
    run = yield* recordPersonAgreement(run, agreement);

    const buildRes = yield* executeStageStep(run, {
      stage: "build",
      engine: "generate",
      actor: agreement.builder,
      instructionId: "master-build",
      bundle: input.bundle,
      budgets: input.budgets,
      step: input.buildStep,
    });
    run = yield* advanceToVerify(buildRes.run, agreement.builder);

    const verifyRes = yield* executeStageStep(run, {
      stage: "verify",
      engine: "judge",
      actor: input.actor,
      instructionId: "master-build",
      bundle: input.bundle,
      budgets: input.budgets,
      step: input.verifyStep,
    });
    run = yield* recordVerifierPass(verifyRes.run, {
      verifier: verifyRes.output.verifier,
    });

    const shipRes = yield* executeStageStep(run, {
      stage: "ship",
      engine: "code",
      actor: input.actor,
      instructionId: "master-build",
      bundle: input.bundle,
      budgets: input.budgets,
      step: input.shipStep,
    });
    run = yield* landMethodRun(shipRes.run, input.actor);

    return {
      run,
      route: routed.decision,
      outputs: {
        ground: groundRes.output,
        sketch: sketchRes.output,
        build: buildRes.output,
        verify: verifyRes.output.verdict,
        ship: shipRes.output,
      },
    };
  });
