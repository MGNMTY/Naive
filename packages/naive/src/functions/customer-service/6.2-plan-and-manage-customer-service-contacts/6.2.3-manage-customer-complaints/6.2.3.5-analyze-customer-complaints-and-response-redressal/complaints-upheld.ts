// 6.2.3.5 "Analyze customer complaints and response/redressal". How many of last month's complaints were found to be right,
// in full or in part, for each reason. A complaint nobody has looked into counts neither way.

import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, type Due } from "../../../activity-tasks.ts";
import { inMonth, monthBack, monthReading } from "../../month-figures.ts";

/** What a complaint with no reason is counted under, so that it is not lost and is not read as the figure for all of them. */
const NO_REASON = "reason-not-recorded";

/** One reading for each reason that a looked into complaint of the month gives. */
export const complaintsUpheld: Due = (f) => {
  const month = monthBack(f.today, 1);
  const found = held(f, SupportCase).filter((c) => c.kind === "complaint" && inMonth(c.opened, month))
    .map((c) => ({ reason: c.reason ?? NO_REASON, findings: (c.complaint?.issues ?? []).flatMap((i) => i.finding ?? []) })).filter((c) => c.findings.length);
  return [...new Set(found.map((c) => c.reason))].toSorted().flatMap((entity) => {
    const of = found.filter((c) => c.reason === entity);
    return monthReading(f, "complaints-upheld", month, { value: of.filter((c) => c.findings.some((x) => x !== "not-upheld")).length, count: of.length, entity });
  });
};
