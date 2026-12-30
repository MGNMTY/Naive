// 6.2.5 "Report incidents and risks to regulatory bodies". Risk and Compliance owns the filing and only a person files, so
// this asks for one for each duty to give notice, with every case that names a harm and every recall that was not withdrawn.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { held, request, type Due } from "../../activity-tasks.ts";

/** The duties to give notice that apply. The other kinds are dates of the calendar, such as a tax or a periodic report, and no harm calls for them. */
const duties = (f: Facts) => held(f, Obligation).filter((d) => d.kind === "notice" && d.status !== "not-applicable");
/** What happened, each with the record that says it. */
const happened = (f: Facts): readonly { readonly ref: string; readonly says: string }[] => [
  ...held(f, SupportCase).flatMap((c) => (c.harm && Object.keys(c.harm).length ? [{ ref: `support-case/${c.id}`, says: `${c.harm.worst ?? "harm"}${c.harm.occurred_on ? ` on ${c.harm.occurred_on}` : ""}${c.product ? ` with ${c.product}` : ""}: ${c.harm.description ?? "nobody has described it yet"}` }] : [])),
  ...held(f, Recall).filter((r) => r.status !== "withdrawn").map((r) => ({ ref: `recall/${r.id}`, says: `recall of ${r.product}: ${r.hazard}` })),
];

/** One request for each duty that is not met yet, while there is something to tell. */
export const filingWanted: Due = (f) => {
  const all = happened(f);
  return all.length ? duties(f).filter((d) => d.status !== "met").map((d) => request(f, "6.2.5", Filing, { type: Obligation, id: d.id }, all.map((x) => x.ref), `Tell ${d.authority} by ${d.due_date}. What happened: ${all.map((x) => x.says).join("; ")}.`, d.due_date)) : [];
};

/** Whether the duty a request rests on is gone, does not apply or is due on another day now, or nothing is left to tell. */
export const filingUnwanted = (r: Rec, f: Facts): boolean => !happened(f).length || !duties(f).some((d) => r.id === requestIdFor(Filing, { type: Obligation, id: d.id }, d.due_date));
