import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Obligation, Ownership } from "../../../../../records/types/records.d.ts";
import { readRecord, recordsIn } from "../../../what-the-rules-read.ts";

/** A holder of equity who is not of the venture: an investor, an advisor, or anyone else it does not employ. */
const OUTSIDE = new Set(["investor", "advisor", "other"]);

/** The test of "the venture has outside shareholders or a filing obligation recorded in its legal obligations". */
export const outsideHoldersOrAFiling = Effect.fn("outsideHoldersOrAFiling")(function* (ctx: StepContext) {
  const ownership = yield* readRecord<Ownership>(ctx.dir, "governance/ownership.json");
  const outside = (Array.isArray(ownership?.holders) ? ownership.holders : []).filter((h) => OUTSIDE.has(h.kind));
  const filings = (yield* recordsIn<Obligation>(ctx.dir, "legal/obligations"))
    .map((o) => o.record)
    .filter((o) => o.kind === "filing" && o.status !== "not-applicable");
  const found = [
    outside.length ? `${outside.length} holder${outside.length === 1 ? "" : "s"} who are not of the venture (${outside.map((h) => `${h.id}, ${h.kind}`).join("; ")})` : "",
    filings.length ? `${filings.length} filing obligation${filings.length === 1 ? "" : "s"} (${filings.map((o) => o.id).join(", ")})` : "",
  ].filter(Boolean);
  if (found.length) return { holds: true, why: `the business records ${found.join(" and ")}` };
  return { holds: false, why: "every holder in the ownership record is of the venture and no obligation is a filing, so nothing is owed to anyone outside it" };
});

/** The rule element 9.3.4.6 runs. */
export const filingsAndShareholderReportsRule: CodeStep = { element: "9.3.4.6", from: "finance/9-3-4-perform-financial-reporting", step: "filings-and-shareholder-reports", kind: "test", run: outsideHoldersOrAFiling };
