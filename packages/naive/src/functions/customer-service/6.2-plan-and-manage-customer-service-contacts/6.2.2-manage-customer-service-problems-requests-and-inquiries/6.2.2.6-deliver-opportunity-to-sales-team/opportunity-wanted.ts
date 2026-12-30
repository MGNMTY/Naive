// 6.2.2.6 "Deliver opportunity to sales team". Marketing and Sales owns the opportunity, so this asks for one for each case
// on which the customer stated a need and answered whether they want to hear more. Sales reads the answer as it was given.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, request, type Due } from "../../../activity-tasks.ts";
import { raisedFrom } from "../../when-due.ts";

const answered = (f: Facts) => held(f, SupportCase).flatMap((c) => { const o = c.sales_opening; return o?.need && o.answer ? [{ id: c.id, customer: c.customer, need: o.need, answer: o.answer, opportunity: o.opportunity }] : []; });

/** One request for each such case that names no opportunity yet. */
export const opportunityWanted: Due = (f) => answered(f).filter((c) => c.opportunity === undefined)
  .map((c) => request(f, "6.2.2.6", Opportunity, { type: SupportCase, id: c.id }, [], `${c.customer === undefined ? "A customer nobody has named yet" : `Customer ${c.customer}`} needs: ${c.need}. Asked about hearing more, they said: ${c.answer}.`));

/** Whether the case a request rests on is gone, or no longer holds a need and an answer. */
export const opportunityUnwanted = (r: Rec, f: Facts): boolean => !answered(f).some((c) => raisedFrom(r, SupportCase).includes(c.id));
