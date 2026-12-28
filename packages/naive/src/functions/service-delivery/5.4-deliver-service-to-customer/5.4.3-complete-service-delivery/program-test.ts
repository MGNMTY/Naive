// What each written activity of Complete service delivery leaves in a business, run for real.
//   node "packages/naive/src/functions/service-delivery/5.4-deliver-service-to-customer/5.4.3-complete-service-delivery/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import { holds, type Leaf } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const part = (id: string, status: string) => ({ id, description: `Practice ${id}`, acceptance: "The customer reads it and says yes", status });
const JOB = { id: "practice-job", client: "practice-customer", title: "Practice job", status: "active", start: "2026-09-01", budget: 10000, currency: "USD", deliverables: [part("report", "accepted"), part("training", "accepted")] };
const { budget: _budget, ...UNPRICED } = JOB;
/** One deliverable is with the customer and not accepted. */
const UNFINISHED = { ...JOB, id: "second-job", client: "second-customer", title: "Second job", deliverables: [part("report", "accepted"), part("training", "delivered")] };
/** Its two invoices come to its budget to the cent, which a sum of fractions misses. */
const PAID = { ...JOB, id: "third-job", client: "third-customer", title: "Third job", status: "closed", budget: 3000.4 };

const invoice = (id: string, customer: string, issue_date: string, value: number, status: string, currency = "USD") =>
  ({ id: `practice-invoice-${id}`, direction: "issued", customer, issue_date, currency, status, lines: [{ description: "Practice work", line_amount: { value, currency } }], payable_amount: { value, currency } });
/** Issued on the day the job started, so it counts. */
const FIRST = invoice("1", "practice-customer", "2026-09-01", 1000.3, "settled"), NEXT = invoice("2", "practice-customer", "2026-10-15", 2000.1, "issued");
const NOT_COUNTED = [
  invoice("3", "practice-customer", "2026-08-31", 400, "settled"), invoice("4", "practice-customer", "2026-11-01", 500, "void"), invoice("5", "practice-customer", "2026-11-02", 600, "draft"),
  { ...invoice("6", "practice-customer", "2026-11-03", 700, "issued"), direction: "received" },
];
const THEIRS = [invoice("7", "third-customer", "2026-09-10", 1000.3, "settled"), invoice("8", "third-customer", "2026-10-10", 2000.1, "disputed")];

const final = (job: { readonly id: string; readonly title: string }, amount: string, counted: readonly string[], ...also: string[]): Leaf => ({
  record: "request", value: { id: `wants-invoice--service-engagement--${job.id}`, wants: "invoice", from: "5.4.3.2", basis: [`service-engagement/${job.id}`, ...counted.map((n) => `invoice/practice-invoice-${n}`)], raised: "2026-12-01", status: "requested" },
  says: { about: [job.title, amount, ...also] },
});

holds(program, "5.4.3.2", {
  given: { "service-engagement": [JOB, UNFINISHED, PAID], invoice: [FIRST, NEXT, ...NOT_COUNTED, ...THEIRS] },
  leaves: [final(JOB, " 6999.6 USD", ["1", "2"])],
  without: [{ record: "invoice", put: null, leaves: [final(JOB, " 10000 USD", []), final(PAID, " 3000.4 USD", [])] }],
  notGoodEnough: [
    { record: "service-engagement", put: [UNPRICED], leaves: [final(JOB, "not known", ["1", "2"])] },
    // With no start day, the invoice from before it counts too.
    { record: "service-engagement", put: [{ ...JOB, start: null }], leaves: [final(JOB, " 6599.6 USD", ["1", "2", "3"])] },
    { record: "invoice", put: [{ ...NEXT, status: "void" }], leaves: [final(JOB, " 8999.7 USD", ["1"])] },
    { record: "invoice", put: [invoice("2", "practice-customer", "2026-10-15", 2000.1, "issued", "EUR")], leaves: [final(JOB, " 8999.7 USD", ["1"], "practice-invoice-2")] },
  ],
  changed: [
    { record: "service-engagement", put: [{ ...JOB, title: "Practice long job", budget: 12000 }], leaves: [final({ ...JOB, title: "Practice long job" }, " 8999.6 USD", ["1", "2"])] },
    { record: "service-engagement", put: [{ ...UNFINISHED, deliverables: JOB.deliverables }], leaves: [final(JOB, " 6999.6 USD", ["1", "2"]), final(UNFINISHED, " 10000 USD", [])] },
    { record: "invoice", put: [invoice("9", "practice-customer", "2026-11-20", 6999.59, "issued")], leaves: [final(JOB, " 0.01 USD", ["1", "2", "9"])] },
    { record: "invoice", put: null, leaves: [final(JOB, " 10000 USD", []), final(PAID, " 3000.4 USD", [])] },
  ],
  takenBack: [
    { record: "service-engagement", put: [{ ...JOB, deliverables: [part("report", "accepted"), part("training", "rejected")] }], leaves: [final(JOB, " 6999.6 USD", ["1", "2"])] },
    { record: "invoice", put: [invoice("9", "practice-customer", "2026-11-20", 6999.6, "issued")], leaves: [final(JOB, " 6999.6 USD", ["1", "2"])] },
  ],
});
