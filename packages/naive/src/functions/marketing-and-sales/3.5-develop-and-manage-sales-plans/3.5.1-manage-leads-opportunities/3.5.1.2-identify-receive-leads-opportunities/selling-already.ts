import { Effect } from "effect";
import { readJson } from "../../../../../core/effect/fs.ts";
import { ventureFile } from "../../../../../core/venture-paths.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Venture } from "../../../../../records/types/records.d.ts";
import { open, opportunities } from "../../../what-the-rules-read.ts";

/** The lifecycle order of the `phase` enum in venture.schema.json. marketing-and-sales-test.ts holds it to that schema. */
export const PHASES: readonly Venture["phase"][] = Object.freeze(["discovery", "validation", "beachhead", "scale", "platform"]);

/** Whether `phase` is `at` or later. Pure. */
export const reached = (phase: Venture["phase"], at: Venture["phase"]): boolean => PHASES.indexOf(phase) >= PHASES.indexOf(at);

/** The business's phase, or null when it keeps no venture record or that record names no phase Naive knows. */
export const phaseOf = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readJson(ventureFile(dir, "venture.json")).pipe(Effect.orElseSucceed((): unknown => null));
  const phase = v !== null && typeof v === "object" && "phase" in v ? v.phase : null;
  return typeof phase === "string" && (PHASES as readonly string[]).includes(phase) ? (phase as Venture["phase"]) : null;
});

/** How a phase reads in a sentence when the venture record names none. */
export const PHASE_UNKNOWN = "no phase (the venture record names none)";

/** The business is in Validation or later, or someone is already in the pipeline talking about buying. */
export const sellingAlready = Effect.fn("sellingAlready")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "validation")) return { holds: true, why: `the business is in ${at}, Validation or later` };
  const talking = (yield* opportunities(ctx.dir)).filter(open);
  if (!talking.length) return { holds: false, why: `the business is in ${at} and no opportunity is open, so nobody is talking to it about buying` };
  return { holds: true, why: `the business is in ${at} and ${talking.length} opportunit${talking.length === 1 ? "y is" : "ies are"} open: ${talking.map((o) => `${o.id} (${o.pipeline_stage})`).join(", ")}` };
});

/** The rule element 3.5.1.2 runs. */
export const askPipelineRule: CodeStep = { element: "3.5.1.2", from: "marketing-and-sales/intake", step: "ask-pipeline", kind: "test", run: sellingAlready };
