import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Obligation, Ownership } from "../../../../../records/types/records.d.ts";
import { readRecord, recordsIn } from "../../../what-the-rules-read.ts";

/** A holder of equity who is no founder and is owed a report: an investor, an advisor, an employee, or anyone else. A pool is held for nobody yet. */
const OWED = new Set(["investor", "advisor", "employee", "other"]);
/** The kinds of duty that a report from the statements answers. */
const REPORTED = new Set(["filing", "report"]);

/** The test of "somebody other than a founder holds a share, or the law wants a filing or a report". */
export const outsideHoldersOrAFiling = Effect.fn("outsideHoldersOrAFiling")(function* (ctx: StepContext) {
  const ownership = yield* readRecord<Ownership>(ctx.dir, "governance/ownership.json");
  const outside = (Array.isArray(ownership?.holders) ? ownership.holders : []).filter((h) => OWED.has(h.kind));
  const filings = (yield* recordsIn<Obligation>(ctx.dir, "legal/obligations"))
    .map((o) => o.record)
    .filter((o) => REPORTED.has(o.kind) && o.status !== "not-applicable");
  const found = [
    outside.length ? `${outside.length} holder${outside.length === 1 ? "" : "s"} other than its founders (${outside.map((h) => `${h.id}, ${h.kind}`).join("; ")})` : "",
    filings.length ? `${filings.length} dut${filings.length === 1 ? "y" : "ies"} to file or report (${filings.map((o) => o.id).join(", ")})` : "",
  ].filter(Boolean);
  if (found.length) return { holds: true, why: `the business records ${found.join(" and ")}` };
  return { holds: false, why: "every holder in the ownership record is a founder and no obligation is a filing or a report, so nobody is owed one" };
});

/** The rule element 9.3.4.6 runs. */
export const filingsAndShareholderReportsRule: CodeStep = { element: "9.3.4.6", from: "finance/9-3-4-perform-financial-reporting", step: "filings-and-shareholder-reports", kind: "test", run: outsideHoldersOrAFiling };
