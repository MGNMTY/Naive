import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../../engine/workflow-facts.ts";
import { now } from "../../../../../platform/clock.ts";
import type { Process } from "../../../../../records/types/records.d.ts";

/** Half a year, the two quarters a process may go unreviewed before the catalog has gone stale. */
const TWO_QUARTERS_MS = 183 * 86400000;

/** A process in the catalog is retired, or has gone more than two quarters without a review. */
export const staleProcess = Effect.fn("staleProcess")(function* (ctx: StepContext) {
  const stale = (yield* recordsUnder<Process>(ctx.dir, "capabilities/processes"))
    .map(({ record }) => record)
    .filter((p) => p.status === "retired" || !p.last_reviewed || Date.parse(`${p.last_reviewed}T00:00:00Z`) < now().getTime() - TWO_QUARTERS_MS);
  if (stale.length) return { holds: true, why: `${stale.length} process${stale.length === 1 ? " is" : "es are"} retired or unreviewed for more than two quarters: ${stale.map((p) => `${p.id} (${p.status}, reviewed ${p.last_reviewed ?? "never"})`).join(", ")}` };
  return { holds: false, why: "every process in the catalog is live and was reviewed inside two quarters" };
});

/** The rule element 13.4.1.9 runs. */
export const assessCulturalContextRule: CodeStep = { element: "13.4.1.9", from: "capabilities/13-4-1-plan-for-change", step: "assess-cultural-context", kind: "test", run: staleProcess };
