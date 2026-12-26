// service-delivery 5.4.3 "Complete service delivery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_4_3 } from "./element.ts";
import { activity, process, unchecked, unwritten, type Rec } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { all, raising, ref } from "../../raises.ts";

/** The states of an invoice its customer has been sent. A draft has not gone out, and a void one asks for nothing. */
const ISSUED: ReadonlySet<string> = new Set(["issued", "settled", "disputed"]);
const jobOf = (e: Rec): ServiceEngagement => e.value as unknown as ServiceEngagement;
const billOf = (i: Rec): Invoice => i.value as unknown as Invoice;
/** Summed in whole cents, so parts that make up the budget exactly leave nothing over. */
const cents = (n: number): number => Math.round(n * 100);

export const program = process(e5_4_3, {
  title: "Complete service delivery",
  activities: {
    "5.4.3.1": activity({
      title: "Conduct service delivery/project review and evaluate success",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.2": raising("5.4.3.2", "Complete/finalize financial management activities", [{
      raises: "requests", title: "Ask for the invoice of the final amount of each job whose work is all accepted", needs: [ServiceEngagement], mayRead: [Invoice], names: ["wants-invoice-"],
      wanted: (f) => all(f, ServiceEngagement).filter((e) => jobOf(e).deliverables.every((d) => d.status === "accepted")).flatMap((e) => {
        const { title, client, start, budget, currency } = jobOf(e);
        const issued = all(f, Invoice).filter((i) => { const v = billOf(i); return v.direction === "issued" && v.customer === client && ISSUED.has(v.status ?? "draft") && (!start || v.issue_date >= start); });
        // An invoice in another currency cannot be taken from the budget, so it is named and not counted.
        const counts = (i: Rec): boolean => !currency || billOf(i).payable_amount.currency === currency, counted = issued.filter(counts), apart = issued.filter((i) => !counts(i));
        const left = budget === undefined ? null : cents(budget) - counted.reduce((sum, i) => sum + cents(billOf(i).payable_amount.value), 0);
        if (left !== null && left <= 0) return [];
        return [{
          wants: Invoice, subject: `${e.id}-final-amount`, basis: [ref(ServiceEngagement, e), ...counted.map((i) => ref(Invoice, i))],
          about: `the final amount for ${title}: ${left === null ? "not known, because the job has no budget" : `${left / 100}${currency ? ` ${currency}` : ""}`}${apart.length ? `. Not counted, because the currency is another: ${apart.map((i) => i.id).join(", ")}` : ""}`,
        }];
      }),
    }]),
    "5.4.3.3": activity({
      title: "Confirm delivery according to contract terms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.4": activity({
      title: "Release resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.5": activity({
      title: "Manage service delivery completion",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.6": activity({
      title: "Harvest knowledge",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.7": activity({
      title: "Archive records and update systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceEngagement, ServiceOffer],
});
