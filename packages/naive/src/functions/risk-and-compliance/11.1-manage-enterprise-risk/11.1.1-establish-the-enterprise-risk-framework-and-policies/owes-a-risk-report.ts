import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { readRecord, recordsUnder } from "../../../../engine/workflow-facts.ts";
import type { Board, StakeholderUpdate } from "../../../../records/types/records.d.ts";

/** Someone outside the founders reads a risk report: the business has a board, or it has sent an investor update. */
export const owesARiskReport = Effect.fn("owesARiskReport")(function* (ctx: StepContext) {
  const boards = (yield* readRecord<Board>(ctx.dir, "governance/board.json"))?.boards ?? [];
  const sent = (yield* recordsUnder<StakeholderUpdate>(ctx.dir, "investor-relations/updates")).map((u) => u.record).filter((u) => u.status === "sent");
  if (boards.length) return { holds: true, why: `the business has ${boards.length} board record${boards.length === 1 ? "" : "s"}: ${boards.map((b) => b.id).join(", ")}` };
  if (sent.length) return { holds: true, why: `the business has sent ${sent.length} investor update${sent.length === 1 ? "" : "s"}, the latest ${sent.map((u) => u.period).toSorted().at(-1)}` };
  return { holds: false, why: "the business has no board record and has sent no investor update, so nobody outside the founders is owed a risk report" };
});

/** The rule element 11.1.1 runs. */
export const reportEnterpriseRiskCheckCitationsRule: CodeStep = { element: "11.1.1", from: "risk-and-compliance/11-1-1-establish-the-enterprise-risk-framework-and", step: "report-enterprise-risk-check-citations", kind: "test", run: owesARiskReport };
