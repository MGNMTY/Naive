import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../../engine/workflow-facts.ts";
import type { Handoff } from "../../../../../records/types/records.d.ts";

/** A handoff is still open: ready and unclaimed, or in progress. Whether it is late is in no record. */
export const handoffsOpen = Effect.fn("handoffsOpen")(function* (ctx: StepContext) {
  const open = (yield* recordsUnder<Handoff>(ctx.dir, "operations/handoffs"))
    .map(({ record }) => record)
    .filter((h) => h.status === "ready" || h.status === "in-progress");
  if (open.length) return { holds: true, why: `${open.length} handoff${open.length === 1 ? " is" : "s are"} still open: ${open.map((h) => `${h.id} (${h.status})`).join(", ")}` };
  return { holds: false, why: "no handoff is ready or in progress, so none has sat anywhere" };
});

/** The rule element 1.2.5.3 runs. */
export const developRoleActivityDiagramsToAssessHandOffActivityRule: CodeStep = { element: "1.2.5.3", from: "strategy/1-2-5-create-organizational-design", step: "develop-role-activity-diagrams-to-assess-hand-off-activity", kind: "test", run: handoffsOpen };
