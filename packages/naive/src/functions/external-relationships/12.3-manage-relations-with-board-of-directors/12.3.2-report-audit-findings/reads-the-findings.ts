import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { readRecord, recordsUnder } from "../../../../engine/workflow-facts.ts";
import type { Board, DataMaster } from "../../../../records/types/records.d.ts";

/** Somebody outside the founders reads a findings report: the venture has a board seat, or it has an investor. */
export const readsTheFindings = Effect.fn("readsTheFindings")(function* (ctx: StepContext) {
  const seats = ((yield* readRecord<Board>(ctx.dir, "governance/board.json"))?.boards ?? []).flatMap((b) => b.seats.map((s) => `${b.id}/${s.id}`));
  if (seats.length) return { holds: true, why: `the venture has ${seats.length} board seat${seats.length === 1 ? "" : "s"}: ${seats.join(", ")}` };
  const investors = (yield* recordsUnder<DataMaster>(ctx.dir, "investors")).map(({ record }) => record.id);
  if (investors.length) return { holds: true, why: `the venture has ${investors.length} investor record${investors.length === 1 ? "" : "s"}: ${investors.join(", ")}, one of which may hold information rights` };
  return { holds: false, why: "the venture has no board seat and no investor record, so nobody outside the founders reads a findings report" };
});

/** The rule element 12.3.2 runs. */
export const draftTheReportRule: CodeStep = { element: "12.3.2", from: "external-relationships/12-3-2-report-audit-findings", step: "draft-the-report", kind: "test", run: readsTheFindings };
