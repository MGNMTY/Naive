// Typed per-stage retry counts, timeouts, and token ceilings owned by Daedalus (EE-448).
// Imports only Effect and local schema; zero packages/naive imports.
import { Schema } from "effect";
import { LIVE_STAGES, type LiveMethodStage, StageBudget } from "./schema.ts";

/** Full budget map keyed by each live build-method stage. */
export type StageBudgetConfig = Readonly<Record<LiveMethodStage, StageBudget>>;

/**
 * Conservative starting defaults per EE-448:
 * - 3 retries per code, judge, or generate stage
 * - 0 automatic retries on person-agree
 * - explicit cancel on timeout
 */
export const DEFAULT_STAGE_BUDGETS: StageBudgetConfig = {
  ground: {
    stage: "ground",
    maxRetries: 3,
    timeoutMs: 300_000,
    maxTokens: 60_000,
    cancelOnTimeout: true,
  },
  sketch: {
    stage: "sketch",
    maxRetries: 3,
    timeoutMs: 600_000,
    maxTokens: 120_000,
    cancelOnTimeout: true,
  },
  agree: {
    stage: "agree",
    maxRetries: 0,
    timeoutMs: 86_400_000,
    maxTokens: 10_000,
    cancelOnTimeout: true,
  },
  build: {
    stage: "build",
    maxRetries: 3,
    timeoutMs: 1_800_000,
    maxTokens: 200_000,
    cancelOnTimeout: true,
  },
  verify: {
    stage: "verify",
    maxRetries: 3,
    timeoutMs: 900_000,
    maxTokens: 100_000,
    cancelOnTimeout: true,
  },
  ship: {
    stage: "ship",
    maxRetries: 3,
    timeoutMs: 600_000,
    maxTokens: 30_000,
    cancelOnTimeout: true,
  },
};

/** Validates a StageBudgetConfig against EE-448 invariants. Pure. */
export function validateStageBudgets(config: StageBudgetConfig): readonly string[] {
  const errors: string[] = [];
  const decode = Schema.decodeUnknownSync(StageBudget);

  for (const stage of LIVE_STAGES) {
    const budget = config[stage];
    if (!budget) {
      errors.push(`missing budget for stage ${stage}`);
      continue;
    }
    try {
      decode(budget);
    } catch (e) {
      errors.push(`invalid budget for stage ${stage}: ${String(e)}`);
      continue;
    }
    if (budget.stage !== stage) {
      errors.push(`budget key ${stage} does not match budget.stage ${budget.stage}`);
    }
    if (!Number.isInteger(budget.maxRetries) || budget.maxRetries < 0) {
      errors.push(`stage ${stage} maxRetries must be a non-negative integer`);
    }
    if (stage === "agree" && budget.maxRetries !== 0) {
      errors.push("EE-448 requires 0 automatic retries on agree (person-agree)");
    }
    if (!Number.isFinite(budget.timeoutMs) || budget.timeoutMs <= 0) {
      errors.push(`stage ${stage} timeoutMs must be positive`);
    }
    if (!Number.isFinite(budget.maxTokens) || budget.maxTokens <= 0) {
      errors.push(`stage ${stage} maxTokens must be positive`);
    }
  }

  return errors;
}
