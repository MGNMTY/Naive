import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { PHASE_UNKNOWN, engagements, phaseOf, reached, running } from "./what-the-rules-read.ts";

/** The business is in Beachhead or later, or a client engagement is running (active) or signed (it names the day it was signed). */
export const engagementRunningOrSigned = Effect.fn("engagementRunningOrSigned")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "beachhead")) return { holds: true, why: `the business is in ${at}, Beachhead or later` };
  const all = yield* engagements(ctx.dir);
  const found = all.filter((e) => running(e) && (e.status === "active" || e.sow_signed != null));
  if (!found.length) return { holds: false, why: `the business is in ${at} and holds no engagement that is running or signed, of ${all.length} in all` };
  return { holds: true, why: `the business is in ${at} and ${found.length} engagement${found.length === 1 ? " is" : "s are"} running or signed: ${found.map((e) => e.id).join(", ")}` };
});

/** The rule the intake runs. */
export const askEngagementsRule: CodeStep = { element: null, from: "service-delivery/intake", step: "ask-engagements", kind: "test", run: engagementRunningOrSigned };
