// Tests the customer-service function's code steps (each in the folder of the element it serves): every code body and every
// step test the function carries is run on an in-memory business (MemoryFs), for a case that holds and a case that
// does not. It also holds that CODE_STEPS names no rule twice.
//
// The business the cases are built from is the coaching example venture (packages/naive/src/records/examples/
// coaching/ventures/steadfast): the same record shapes, cut down to what each rule reads.
//
//   node packages/naive/src/functions/customer-service/code-steps-test.ts

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Effect } from "effect";
import { MemoryFs } from "../../core/effect/fs.ts";
import { keyOf, type StepContext } from "../../engine/program/code.ts";
import { phasesDir } from "../../phases/phases.ts";
import { CODE_STEPS } from "./code-steps.ts";
import { beachheadOrAnyCase, beachheadOrOpenCase } from "./6.1-develop-customer-service-strategy/6.1.1-define-customer-service-requirements-across-the-enterprise/has-anyone-asked.ts";
import { costEachChannel } from "./6.1-develop-customer-service-strategy/6.1.3-define-and-manage-customer-service-channel-strategy/cost-each-channel.ts";
import { anyToolConnected } from "./6.1-develop-customer-service-strategy/6.1.6-identify-and-define-customer-service-strategy-integrations/any-tool-connected.ts";
import { analyzeComplaints } from "./6.2-plan-and-manage-customer-service-contacts/6.2.3-manage-customer-complaints/6.2.3.5-analyze-customer-complaints-and-response-redressal/analyze-complaints.ts";
import { refundAuthorized } from "./6.2-plan-and-manage-customer-service-contacts/6.2.4-process-returns/6.2.4.2-process-return-and-record-reason/refund-authorized.ts";
import { recordsItsSpending } from "./6.3-service-products-after-sales/6.3.2-process-warranty-claims/6.3.2.10-reconcile-warranty-transaction-disposition/records-its-spending.ts";
import { measureContacts } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.1-measure-customer-satisfaction-with-customer-problems-requests-and-inquiries-handling/6.5.1.2-analyze-customer-service-data-and-identify-improvement-opportunities/measure-contacts.ts";
import { moreThanOneChannel } from "./6.5-evaluate-customer-service-operations-and-customer-satisfaction/6.5.3-measure-customer-satisfaction-with-products-and-services/6.5.3.3-solicit-customer-feedback-on-cross-channel-experience/more-than-one-channel.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };

/** Every shipped phase module, so a rule that asks how far the business stands reads the real lifecycle order. */
const phases: Record<string, string> = {};
for (const id of readdirSync(phasesDir())) {
  const file = join(phasesDir(), id, "phase.json");
  try { phases[file] = readFileSync(file, "utf8"); } catch { /* a folder with no phase.json is not a phase */ }
}

const on = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs({ ...phases, ...Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])) }))));
const ctx = (workflow: string, step: string, run = "r2"): StepContext => ({ dir: "/v", workflow: `customer-service/${workflow}`, run, step });

// ---- The business the rules read.
const policy = {
  channels: [{ channel: "email" }, { channel: "chat" }],
  targets: [{ channel: "email", first_response_hours: 24 }, { channel: "chat", first_response_hours: 2 }],
  refunds: { rule: "Inside 30 days, in full." },
  escalate_when: ["The customer asks for a person."],
};
type Case = { id: string; opened: string; channel: string; kind: string; summary: string; status: string; reason?: string; first_response?: string; resolved?: string; root_cause?: string; repeat_of?: string; refund?: unknown };
const supportCase = (id: string, over: Partial<Case> = {}): Case => ({
  id, opened: "2026-11-20T09:00:00Z", channel: "email", kind: "question", summary: `Case ${id}`, status: "open", reason: "billing", ...over,
});
const cases = (...all: Case[]): Record<string, unknown> => Object.fromEntries(all.map((c) => [`/v/support/cases/${c.id}.json`, c]));
const ranOn = (workflow: string, at: string) => ({ "/v/.naive/workflow-runs.jsonl": `${JSON.stringify({ workflow: `customer-service/${workflow}`, run: "r1", outcome: "done", at })}\n` });
const venture = (phase: string) => ({ "/v/venture.json": { id: "steadfast", name: "Steadfast", phase } });

// ---- weekly-contact-review measure, and intake ask-open-cases before Beachhead.
const measured = on({ ...ranOn("weekly-contact-review", "2026-11-15T00:00:00Z"), ...cases(supportCase("c1", { first_response: "2026-11-20T10:00:00Z" })), "/v/support/policy.json": policy },
  measureContacts.run(ctx("weekly-contact-review", "measure")));
expect("measure holds and says what it counted since the last finished run", measured.ok && /1 cases since the last finished run on 2026-11-15/.test(measured.why), measured);
const notNeeded = on(venture("discovery"), beachheadOrOpenCase.run(ctx("intake", "ask-open-cases")));
expect("ask-open-cases does not hold before Beachhead with no case open, and says why", !notNeeded.holds && /before Beachhead and no case is open/.test(notNeeded.why), notNeeded);

// ---- 6-1-3 cost-each-channel.
const perChannel = on({
  ...ranOn("6-1-3-define-and-manage-customer-service-channel", "2026-11-15T00:00:00Z"),
  "/v/support/policy.json": policy,
  ...cases(
    supportCase("c1", { first_response: "2026-11-20T10:00:00Z" }),
    supportCase("c2", { channel: "chat", reason: "app-access", first_response: "2026-11-21T20:00:00Z", opened: "2026-11-21T09:00:00Z" }),
    supportCase("c3", { channel: "email", reason: "billing", opened: "2026-11-22T09:00:00Z" }),
  ),
}, costEachChannel.run(ctx("6-1-3-define-and-manage-customer-service-channel", "cost-each-channel")));
expect("cost-each-channel counts each channel's cases, the share inside the policy's own target, and the reasons that came through one channel alone",
  perChannel.ok
  && /3 cases since the last finished run on 2026-11-15/.test(perChannel.why)
  && /chat brought 1, 0 of the 1 it answered inside its 2-hour first response target/.test(perChannel.why)
  && /email brought 2, 1 of the 1 it answered inside its 24-hour first response target, 1 with no first reply/.test(perChannel.why)
  && /one channel alone: app-access only through chat, billing only through email/.test(perChannel.why), perChannel);
const noCase = on(ranOn("6-1-3-define-and-manage-customer-service-channel", "2026-11-15T00:00:00Z"), costEachChannel.run(ctx("6-1-3-define-and-manage-customer-service-channel", "cost-each-channel")));
expect("cost-each-channel counts nothing when no case was opened in the period, and says so", noCase.ok && /no case was opened since the last finished run on 2026-11-15/.test(noCase.why), noCase);

// ---- 6-2-3 analyze-complaints.
const byCause = on(cases(
  supportCase("x1", { kind: "complaint", root_cause: "late-reply", resolved: "2026-11-22T09:00:00Z" }),
  supportCase("x2", { kind: "complaint", root_cause: "late-reply" }),
  supportCase("x3", { kind: "question" }),
), analyzeComplaints.run(ctx("6-2-3-manage-customer-complaints", "analyze-complaints")));
expect("analyze-complaints counts only the complaints, by cause, with the days to redress and every cause behind more than one",
  byCause.ok
  && /2 complaints, by cause late-reply 2/.test(byCause.why)
  && /x1 2\.0, 1 not resolved yet/.test(byCause.why)
  && /causes behind more than one complaint: late-reply \(2\)/.test(byCause.why)
  && /no source, because the support case records no acceptance/.test(byCause.why), byCause);
const noComplaint = on(cases(supportCase("x3")), analyzeComplaints.run(ctx("6-2-3-manage-customer-complaints", "analyze-complaints")));
expect("analyze-complaints counts nothing when no case is a complaint", noComplaint.ok && /records no case of kind complaint/.test(noComplaint.why), noComplaint);

// ---- weekly-contact-review measure.
const week = on({
  ...ranOn("weekly-contact-review", "2026-11-15T00:00:00Z"),
  "/v/support/policy.json": policy,
  "/v/customers/ana.json": { id: "ana", name: "Ana" },
  "/v/customers/ben.json": { id: "ben", name: "Ben" },
  ...cases(
    supportCase("c0", { opened: "2026-11-10T09:00:00Z" }),
    supportCase("c1", { first_response: "2026-11-20T10:00:00Z" }),
    supportCase("c2", { opened: "2026-11-22T09:00:00Z", reason: "billing", repeat_of: "c1" }),
  ),
}, measureContacts.run(ctx("weekly-contact-review", "measure")));
expect("measure counts the week's cases by reason, per customer record, the share inside target and the repeat contacts",
  week.ok
  && /2 cases since the last finished run on 2026-11-15, by reason billing 2/.test(week.why)
  && /1\.00 per customer over 2 customer records, since the customer record holds no active flag/.test(week.why)
  && /1 of the 1 answered cases on a channel the policy sets a target for were answered inside it, 1 with no first reply/.test(week.why)
  && /1 repeat contacts inside seven days: c2 after c1/.test(week.why), week);
const quiet = on(ranOn("weekly-contact-review", "2026-11-15T00:00:00Z"), measureContacts.run(ctx("weekly-contact-review", "measure")));
expect("measure counts nothing in a week with no case", quiet.ok && /no case was opened since the last finished run on 2026-11-15/.test(quiet.why), quiet);

// ---- 6-1-6 check-the-tools.
const connected = on({ "/v/it/connections/helpdesk.json": { id: "helpdesk", status: "connected" }, "/v/it/connections/books.json": { id: "books", status: "declared" } },
  anyToolConnected.run(ctx("6-1-6-identify-and-define-customer-service-strategy", "check-the-tools")));
expect("check-the-tools holds while a connection is connected, and says the record does not name what it is",
  connected.holds && /1 connected tool \(helpdesk\)/.test(connected.why) && /does not say which is a helpdesk/.test(connected.why), connected);
const none = on({ "/v/it/connections/books.json": { id: "books", status: "declared" } }, anyToolConnected.run(ctx("6-1-6-identify-and-define-customer-service-strategy", "check-the-tools")));
expect("check-the-tools does not hold when no connection is connected", !none.holds && /none of the 1 connection records is connected/.test(none.why), none);

// ---- 6-2-4 process-return.
const refunded = on(cases(supportCase("r1", { refund: { amount: 40, currency: "USD", decision: "refund-r1" } })), refundAuthorized.run(ctx("6-2-4-process-returns", "process-return")));
expect("process-return holds once a case records a refund a person approved", refunded.holds && /1 case already record a refund/.test(refunded.why), refunded);
const noAuthority = on(cases(supportCase("r1")), refundAuthorized.run(ctx("6-2-4-process-returns", "process-return")));
expect("process-return does not hold with no refund on a case and no decided decision",
  !noAuthority.holds && /nobody has authorized a return or a refund/.test(noAuthority.why), noAuthority);
const returned = (status: string) => on({ ...cases(supportCase("r1")), "/v/support/returns/b1.json": { id: "b1", status, customer: "ana", reason: "Too small", lines: [{ item: "shirt", quantity: 1 }] } }, refundAuthorized.run(ctx("6-2-4-process-returns", "process-return")));
expect("process-return holds once a person approved a return, and not while the return waits for one",
  returned("approved").holds && /approved 1 return: b1/.test(returned("approved").why) && !returned("submitted").holds, returned("approved"));

// ---- 6-3-2 reconcile-disposition.
const spends = on({ "/v/finance/spend/nov.json": { id: "nov", amount: 12, currency: "USD" } }, recordsItsSpending.run(ctx("6-3-2-process-warranty-claims", "reconcile-disposition")));
const spendsNot = on({}, recordsItsSpending.run(ctx("6-3-2-process-warranty-claims", "reconcile-disposition")));
expect("reconcile-disposition holds while the spend register holds a line and not while it is empty",
  spends.holds && /holds 1 line/.test(spends.why) && !spendsNot.holds && /holds no line/.test(spendsNot.why), [spends, spendsNot]);

// ---- 6-5-3 ask-cross-channel.
const crossed = on({ "/v/support/policy.json": policy }, moreThanOneChannel.run(ctx("6-5-3-measure-customer-satisfaction-with-products-and", "ask-cross-channel")));
expect("ask-cross-channel holds when the policy names more than one channel", crossed.holds && /answered on chat, email/.test(crossed.why), crossed);
const oneChannel = on(cases(supportCase("c1")), moreThanOneChannel.run(ctx("6-5-3-measure-customer-satisfaction-with-products-and", "ask-cross-channel")));
expect("ask-cross-channel does not hold when every channel named or used is the same one",
  !oneChannel.holds && /Every channel named or used is email/.test(oneChannel.why), oneChannel);
const unknownChannels = on({}, moreThanOneChannel.run(ctx("6-5-3-measure-customer-satisfaction-with-products-and", "ask-cross-channel")));
expect("ask-cross-channel holds when no policy and no case name a channel", unknownChannels.holds && /is unknown/.test(unknownChannels.why), unknownChannels);

// ---- intake ask-channels and ask-open-cases.
const beachhead = on(venture("beachhead"), beachheadOrAnyCase.run(ctx("intake", "ask-channels")));
expect("ask-channels holds in Beachhead with no case at all", beachhead.holds && /in Beachhead or later/.test(beachhead.why), beachhead);
const asked = on({ ...venture("discovery"), ...cases(supportCase("c1")) }, beachheadOrAnyCase.run(ctx("intake", "ask-channels")));
expect("ask-channels holds before Beachhead once a customer has asked for help", asked.holds && /1 customer has already asked for help/.test(asked.why), asked);
const neither = on(venture("discovery"), beachheadOrAnyCase.run(ctx("intake", "ask-channels")));
expect("ask-channels does not hold before Beachhead with no case", !neither.holds && /no customer has asked for help/.test(neither.why), neither);
const noPhase = on({}, beachheadOrAnyCase.run(ctx("intake", "ask-channels")));
expect("ask-channels holds when the business names no phase a module knows", noPhase.holds && /is unknown/.test(noPhase.why), noPhase);
const openNow = on({ ...venture("discovery"), ...cases(supportCase("c1", { status: "waiting-on-customer" })) }, beachheadOrOpenCase.run(ctx("intake", "ask-open-cases")));
expect("ask-open-cases holds before Beachhead while a case is open", openNow.holds && /1 case is open now/.test(openNow.why), openNow);
const allClosed = on({ ...venture("discovery"), ...cases(supportCase("c1", { status: "closed" })) }, beachheadOrOpenCase.run(ctx("intake", "ask-open-cases")));
expect("ask-open-cases does not hold before Beachhead when every case is closed", !allClosed.holds && /no case is open/.test(allClosed.why), allClosed);

// ---- CODE_STEPS names each rule once, under an element of this function.
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS names each rule once, each serving a customer service element",
  CODE_STEPS.length === 9 && CODE_STEPS.every((c) => c.element?.startsWith("6.") && c.from.startsWith("customer-service/")) && new Set(keys).size === keys.length, keys);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passing");
