// What 3.5.2.3 opens: one note for each customer whose account is reviewed, with what the business wants from the review. Pure.
import type { Brief, Facts } from "../../../../../engine/program/program.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { exchanges } from "../../an-exchange-a-person-tells.ts";
import { customersOf } from "../customers-who-ordered.ts";
import { all } from "../../../what-a-run-reads.ts";

export const reviews = exchanges({ prefix: "account-review-", told: (n) => !!n.outcome?.trim() });
export const reviewed = (f: Facts): readonly string[] => customersOf(all(f, SalesOrder));

const OVER: ReadonlySet<string> = new Set(["closed", "cancelled", "resolved", "won", "lost", "accepted"]);

/** One review for each customer who has none open, drawn from what is still open between the two sides. */
export const toReview = (f: Facts): readonly Brief[] => reviewed(f).filter((c) => reviews.isDue(f, c)).map((customer) => ({
  about: reviews.idOf(f, customer),
  inputs: {
    work_under_way: all(f, ServiceEngagement).filter((w) => w.client === customer && !OVER.has(w.status)).map(({ title, deliverables }) => ({ title, deliverables: deliverables.filter((d) => !OVER.has(d.status)).map(({ description, due }) => ({ description, due })) })),
    problems_still_open: all(f, SupportCase).filter((c) => c.customer === customer && !OVER.has(c.status)).map(({ summary, status }) => ({ summary, status })),
    sales_in_view: all(f, Opportunity).filter((o) => o.customer === customer && !OVER.has(o.pipeline_stage)).map(({ title, pipeline_stage }) => ({ title, pipeline_stage })),
  },
  fixed: { ...reviews.settled(f, customer), kind: "meeting", about: `Account review with ${customer}`, customer },
}));
