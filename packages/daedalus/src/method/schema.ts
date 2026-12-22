// Typed schemas, state-machine invariants, and agreement form validator for Daedalus method-run (D14, EE-369, EE-445, EE-448).
// Imports only Effect; zero packages/naive imports.
import { Schema } from "effect";

/** The six live stages of the Daedalus build method in strict linear order. */
export const LIVE_STAGES = ["ground", "sketch", "agree", "build", "verify", "ship"] as const;
export const LiveMethodStage = Schema.Literals(LIVE_STAGES);
export type LiveMethodStage = typeof LiveMethodStage.Type;

/** Absorbing terminal states for a method-run. */
export const TERMINAL_STAGES = ["done", "cancelled", "failed"] as const;
export const TerminalMethodStage = Schema.Literals(TERMINAL_STAGES);
export type TerminalMethodStage = typeof TerminalMethodStage.Type;

/** All reachable stages of a method-run (MethodRun.tla). */
export const ALL_STAGES = [...LIVE_STAGES, ...TERMINAL_STAGES] as const;
export const MethodStage = Schema.Literals(ALL_STAGES);
export type MethodStage = typeof MethodStage.Type;

/** Execution engine declared by a stage step (EE-369). */
export const StepEngine = Schema.Literals(["code", "judge", "generate", "person"]);
export type StepEngine = typeof StepEngine.Type;

/** Actor kind used for authority checks (EE-369, MethodRun.tla). */
export const ActorKind = Schema.Literals(["system", "agent", "person", "verifier"]);
export type ActorKind = typeof ActorKind.Type;

/** Question type classified by a model before the pure code router picks a method (EE-393, EE-517). */
export const QuestionType = Schema.Literals(["selection", "missing", "contested", "implementation"]);
export type QuestionType = typeof QuestionType.Type;

/** Inquiry methods selected by the pure code router inside ground (EE-393). */
export const InquiryMethod = Schema.Literals(["standards-survey", "gap-hunt", "scholastic-disputation", "implementation-research"]);
export type InquiryMethod = typeof InquiryMethod.Type;

/** Lifecycle status of a work instruction configuration item (ISO 10007, EE-413, EE-447). */
export const WorkInstructionStatus = Schema.Literals(["drafted", "in-force", "superseded", "retired"]);
export type WorkInstructionStatus = typeof WorkInstructionStatus.Type;

/** Metadata for one shipped work instruction file under packages/daedalus/work-instructions/ (EE-447). */
export const WorkInstructionMeta = Schema.Struct({
  id: Schema.String,
  file: Schema.String,
  version: Schema.String,
  status: WorkInstructionStatus,
  extendsPstackPrinciple: Schema.String,
  stages: Schema.Array(LiveMethodStage),
});
export type WorkInstructionMeta = typeof WorkInstructionMeta.Type;

/** Per-stage retry count, timeout, and token ceiling (EE-448). */
export const StageBudget = Schema.Struct({
  stage: LiveMethodStage,
  maxRetries: Schema.Number,
  timeoutMs: Schema.Number,
  maxTokens: Schema.Number,
  cancelOnTimeout: Schema.Boolean,
});
export type StageBudget = typeof StageBudget.Type;

/** Structured event types emitted by a method-run. */
export const MethodRunEventType = Schema.Literals([
  "started",
  "routed",
  "researched",
  "step-done",
  "waiting-person",
  "agreed",
  "verified",
  "landed",
  "cancelled",
  "failed",
]);
export type MethodRunEventType = typeof MethodRunEventType.Type;

/** One append-only event recorded on a method-run. */
export const MethodRunEvent = Schema.Struct({
  at: Schema.String,
  type: MethodRunEventType,
  stage: MethodStage,
  actor: Schema.String,
  pinnedInstructionHash: Schema.String,
  detail: Schema.optional(Schema.String),
  durationMs: Schema.optional(Schema.Number),
  tokensUsed: Schema.optional(Schema.Number),
});
export type MethodRunEvent = typeof MethodRunEvent.Type;

/** What running our code against the practices for this target showed (EE-517). `none` until it has been run. */
export const ResearchState = Schema.Literals(["none", "clean", "broken", "experiment"]);
export type ResearchState = typeof ResearchState.Type;

/** Persistent per-run record for one method-run (EE-445, MethodRun.tla). */
export const MethodRunRecord = Schema.Struct({
  id: Schema.String,
  target: Schema.String,
  stage: MethodStage,
  baseSha: Schema.String,
  watchedPaths: Schema.Array(Schema.String),
  pinnedInstructionHash: Schema.String,
  pinnedPstackVersion: Schema.String,
  pinnedInstructions: Schema.Record(Schema.String, Schema.String),
  surveyPositions: Schema.Number,
  methodUsed: Schema.NullOr(InquiryMethod),
  research: ResearchState,
  /** False once the sketch changes after its research, so old findings never carry a new sketch. */
  researchCovers: Schema.Boolean,
  agreedByPerson: Schema.Boolean,
  agreementId: Schema.optional(Schema.String),
  builder: Schema.optional(Schema.String),
  verifier: Schema.optional(Schema.String),
  tokensUsedByStage: Schema.Record(Schema.String, Schema.Number),
  startedAt: Schema.String,
  updatedAt: Schema.String,
  events: Schema.Array(MethodRunEvent),
});
export type MethodRunRecord = typeof MethodRunRecord.Type;

/** True when a stage is still live (not done, cancelled, or failed). Pure. */
export function isLiveStage(stage: MethodStage): stage is LiveMethodStage {
  return stage !== "done" && stage !== "cancelled" && stage !== "failed";
}

/** True when an agreement id names an EE decision id or a person message id. Pure. */
export function wellFormedAgreement(id: string): boolean {
  return /^EE-\d+$/.test(id) || /^cmsg_[0-9A-Za-z]+$/.test(id);
}

/**
 * Checks the five MethodRun.tla invariants against a MethodRunRecord. Pure.
 * Returns an empty array when all five invariants hold.
 */
export function checkMethodRunInvariants(run: MethodRunRecord): readonly string[] {
  const violations: string[] = [];

  // 1. BuildRequiresPersonAgreement
  if (run.stage === "build" || run.stage === "verify" || run.stage === "ship" || run.stage === "done") {
    if (!run.agreedByPerson || !run.agreementId || !wellFormedAgreement(run.agreementId)) {
      violations.push(
        `BuildRequiresPersonAgreement violated: stage ${run.stage} requires agreedByPerson=true and well-formed agreementId`,
      );
    }
  }

  // 2. DisputationRequiresSurvey
  if (run.methodUsed === "scholastic-disputation" && run.surveyPositions < 2) {
    violations.push(
      `DisputationRequiresSurvey violated: scholastic-disputation requires surveyPositions >= 2 (got ${run.surveyPositions})`,
    );
  }

  // 3. PinnedInstructionsImmutable
  for (const ev of run.events) {
    if (ev.pinnedInstructionHash !== run.pinnedInstructionHash) {
      violations.push(
        `PinnedInstructionsImmutable violated: event ${ev.type} at ${ev.at} used hash ${ev.pinnedInstructionHash}, expected ${run.pinnedInstructionHash}`,
      );
    }
  }

  // 4. IndependentVerifier
  if (run.stage === "ship" || run.stage === "done") {
    if (!run.verifier || run.verifier === "none" || run.verifier === run.builder) {
      violations.push(
        `IndependentVerifier violated: stage ${run.stage} requires verifier distinct from builder (builder=${run.builder ?? "none"}, verifier=${run.verifier ?? "none"})`,
      );
    }
  }

  // 5. ResearchBeforeAgreement
  if (run.stage === "agree" || run.stage === "build" || run.stage === "verify" || run.stage === "ship" || run.stage === "done") {
    if (run.research !== "clean" || !run.researchCovers) {
      violations.push(
        `ResearchBeforeAgreement violated: stage ${run.stage} requires clean research on the sketch as it stands (research=${run.research}, covers=${run.researchCovers})`,
      );
    }
  }

  return violations;
}
