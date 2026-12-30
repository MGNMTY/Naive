// Which reports a regulator is owed while a recall runs, one for each duty to report, and what each request for one says
// (APQC 6.4.4). Pure. Only a person files, and Risk and Compliance owns the filing, so this asks for it and no more.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Check, Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { held, request } from "../../activity-tasks.ts";

/** What a report cannot be asked for without. */
export const NEEDS: readonly RecordHandle[] = [Obligation, Recall];
/** The duties to report that are still owed: one that was met waits for its next date, and one that does not apply is owed nothing. */
const owed = (f: Facts) => held(f, Obligation).filter((o) => o.kind === "report" && o.status !== "met" && o.status !== "not-applicable");
/** The recalls there is progress to report on: every one that is not over. */
const running = (f: Facts) => held(f, Recall).filter((r) => r.status !== "withdrawn" && r.status !== "closed");

/** How far a recall has come, in words. A number nobody wrote down is said to be missing and is never read as none. */
const progress = (r: Recall & { readonly id: string }): string => {
  const units = r.remedied !== undefined && r.units !== undefined ? `${r.remedied} of ${r.units} units put right`
    : `${r.remedied === undefined ? "nobody wrote down how many units were put right" : `${r.remedied} units put right`}, ${r.units === undefined ? "and nobody wrote down how many are affected" : `of ${r.units} affected`}`;
  return `${r.id} on ${r.product}: ${units}${r.notified === undefined ? "" : `, ${r.notified} holders reached`}`;
};

/** The request for each report that is owed. It names every recall that runs, because no duty says which recall it is about. */
export const dueReports = (f: Facts): readonly Rec[] => {
  const [first, ...more] = running(f).toSorted((a, b) => (a.id < b.id ? -1 : 1));
  if (!first) return [];
  return owed(f).map((o) => request(f, "6.4.4", Filing, { type: Obligation, id: o.id }, [`recall/${first.id}`, ...more.map((r) => `recall/${r.id}`)],
    `${o.title}, to ${o.authority}, due by ${o.due_date}. How far the recall has come: ${[first, ...more].map(progress).join("; ")}.`, o.due_date));
};
/** Whether the report a request asks for is no longer owed, because its duty or every recall behind it is gone or over, or the duty is due on another day now. */
export const noLongerOwed = (r: Rec, f: Facts): boolean => !dueReports(f).some((d) => d.id === r.id);
/** With no report owed there is nothing left to do, so nobody is asked to try again. */
export const nothingOwed: Check = {
  says: "no report is owed", reads: NEEDS.map(placeOf),
  check: (f) => (dueReports(f).length ? { ok: false, why: "a report is owed" } : { ok: true, why: "no report on a recall is owed" }),
};
