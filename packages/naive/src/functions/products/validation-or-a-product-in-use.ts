import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import type { Venture } from "../../records/types/records.d.ts";
import { liveNamed, liveProducts, readRecord } from "./what-the-rules-read.ts";

/** The lifecycle phases in order, as venture.schema.json declares them (check-team.ts holds the same list). */
export const PHASES = ["discovery", "validation", "beachhead", "scale", "platform"];

/** The business's phase, or null when venture.json is missing or names none this list holds. */
export const phaseOf = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readRecord<Venture>(dir, "venture.json");
  const phase: unknown = v?.phase;
  return typeof phase === "string" && PHASES.includes(phase) ? phase : null;
});

/** Whether a business at `phase` stands at `least` or later. A phase nobody recorded is later than nothing. Pure. */
export const atLeast = (phase: string | null, least: string): boolean => phase !== null && PHASES.indexOf(phase) >= PHASES.indexOf(least);

/** The test of "the business is in Validation or later, or users already use a product". */
export const validationOrAProductInUse = Effect.fn("validationOrAProductInUse")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const standing = phase === null ? "the business records no phase" : `the business is in ${phase}`;
  if (atLeast(phase, "validation")) return { holds: true, why: `${standing}, which is validation or later` };
  const live = yield* liveProducts(ctx.dir);
  if (live.products.length || live.capabilities.length) return { holds: true, why: `${standing}, and the business records ${liveNamed(live)}` };
  return { holds: false, why: `${standing}, which is before validation, and no product card and no capability is live, so nobody hits a defect yet` };
});

/** The rule the intake runs. */
export const askBugsRule: CodeStep = { element: null, from: "products/intake", step: "ask-bugs", kind: "test", run: validationOrAProductInUse };
