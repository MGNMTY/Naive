// What 3.5.5.3 "Evaluate partner/alliance results" is to write. It is specified and not built: the results stay worked out
// from the sales, but what to do about a partner is a choice, and nothing asks it or keeps the reason.
import { create } from "../../../../../engine/program/acts.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { PartnerAgreement } from "../../../../shared/owed.ts";
import { E3_5_5_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const reseller: Partner = { id: "test-reseller", status: "active", party: "test-reseller-company", kind: "reseller", agreement: "test-reseller-agreement" };
const agreement: Contract = { id: "test-reseller-agreement", status: "issued", title: "Test reseller agreement", counterparty: "test-reseller-company", contract_type: "reseller", terms: [{ id: "test-target", kind: "obligation", on: "them", text: "Bring five new test shops by the end of June", due: "2026-06-30" }] };
const lead: Opportunity = { id: "test-shop-sale", title: "Test workshop for Test Shop", account: "test-shop", pipeline_stage: "won", source: "partner", partner: "test-reseller", created: "2026-04-10T09:00:00Z" };
const order: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-shop", opportunity: "test-shop-sale", issue_date: "2026-05-02", lines: [{ id: "test-line-1", description: "Test workshop", quantity: 1 }] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const keep = { id: "keep-and-train", label: "Keep the partner and train it once more", why: "What it brings turns into orders, so more practice is likely to pay.", proposed_by: agent };
const end = { id: "stop-extra-help", label: "Stop the extra help it gets from us", why: "The hours it takes could go to our own sales.", proposed_by: agent };
const target = { claim: "The agreement asks for new test shops by the end of June, and few have come so far", kind: "against" as const, citations: [{ ref: "test-reseller-agreement", locator: "terms" }] };
const noTarget = { claim: "No signed agreement says what the partner was to reach, so this rests on what it brought", kind: "context" as const };
const brought = { claim: "Test Reseller brought the sale to Test Shop, and it was won", kind: "for" as const, citations: [{ ref: "test-shop-sale" }] };
const lost = { claim: "Test Reseller brought the sale to Test Shop, and it was lost", kind: "against" as const, citations: [{ ref: "test-shop-sale" }] };
const nothing = { claim: "No sale on record names Test Reseller", kind: "against" as const };
const ordered = { claim: "The sale to Test Shop became an order", kind: "for" as const, citations: [{ ref: "test-order-1" }] };
const asked: DecisionRecord = { id: "partner-review-test-reseller-2026-q2", question: "What do we do about the partner Test Reseller after this review?", status: "open", candidates: [keep, end], reasons: [target, brought, ordered] };

export const specification: Specification = {
  activity: E3_5_5_3,
  says: "At each review of a sales partner, Naive drafts what could be done next and why, and keeps it as one open decision that a person answers; what the partner sold stays worked out from the sales and the orders.",
  inputs: [
    input(Partner, ["party", "status", "agreement"], {
      missing: { answer: "stop", says: "With no partner there is nothing to review. The first partner starts it." },
      notGoodEnough: { answer: "stop", when: "the partner is only proposed", says: "A partner that has not started has no results yet." },
      changed: { answer: "start-again", says: "Another agreement changes what the partner is held to, so the reasons on an open question are drafted again. An answer a person gave stays, and a new version waits beside it." },
      takenBack: { answer: "stop", says: "A partner that has ended needs no choice about what comes next." },
    }),
    input(Contract, ["counterparty", "status", "terms"], {
      missing: { answer: "go-on", says: "The partner can still be judged on what it brought, and the reasons say that no target was agreed." },
      notGoodEnough: { answer: "go-on", when: "the agreement is not signed yet", says: "A draft binds nobody, so its targets are not used and the reasons say so." },
      changed: { answer: "start-again", says: "Other targets change what falls short, so the reasons on an open question are drafted again. An answer a person gave stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "The targets of a void agreement are not used, and the reasons say so." },
    }),
    input(Opportunity, ["partner", "title", "pipeline_stage"], {
      missing: { answer: "go-on", says: "A partner that brought nothing is exactly what the review should show." },
      notGoodEnough: { answer: "go-on", when: "the sale does not name a partner", says: "It cannot be credited to anybody, so it is left out." },
      changed: { answer: "start-again", says: "A sale that is won, lost or new changes the picture, so the reasons on an open question are drafted again. An answer a person gave stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A sale that is gone no longer speaks for the partner." },
    }),
    input(SalesOrder, ["opportunity", "status"], {
      missing: { answer: "go-on", says: "The sales the partner brought can be judged before any of them is an order." },
      notGoodEnough: { answer: "go-on", when: "the order does not say which sale it came from", says: "It cannot be credited to the partner, so it is left out." },
      changed: { answer: "start-again", says: "A disputed or finished order changes the picture, so the reasons on an open question are drafted again. An answer a person gave stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A void order does not count for the partner." },
    }),
  ],
  notYet: [{ input: PartnerAgreement, meanwhile: "The targets are read from the terms of the contract with the partner." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["partner-review-"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "It starts with partner-review, then the partner and the period, so each review asks once." },
    question: { by: "code", from: ["partner.party"], says: "The same question each time, with the partner's name in it." },
    status: { by: "code", from: [], says: "It starts open, and only a person moves it on." },
    candidates: { by: "worker", from: ["opportunity.pipeline_stage", "contract.terms[].text"], says: "Two or three things that could be done, such as more training, another target or less of our time, each with its reason. Whether to keep, widen, narrow or leave the partnership is asked once before it renews, by 3.4.2.7, and is not offered here." },
    reasons: { by: "worker", from: ["opportunity.partner", "opportunity.title", "opportunity.pipeline_stage", "sales-order.opportunity", "contract.terms[].text", "contract.terms[].due"], says: "What speaks for and against the partner, each with the record it rests on and no worked out total." },
  })],
  stillNeeds: [{ type: "partner-agreement", says: "Each target with its figure and its day, changed there when a person decides on another one." }],
  closes: ["The verdict on the partner and the action that follows, with the reason"],
  example: {
    business: [rec(Partner, reseller), rec(Contract, agreement), rec(Opportunity, lead), rec(SalesOrder, order)],
    leaves: [rec(DecisionRecord, asked)],
    missing: [
      { input: Partner, set: null },
      { input: Contract, set: null, leaves: [rec(DecisionRecord, { ...asked, reasons: [noTarget, brought, ordered] })] },
      { input: Opportunity, set: null, leaves: [rec(DecisionRecord, { ...asked, candidates: [{ ...keep, why: "It has had little time to learn how to sell the test workshop." }, end], reasons: [target, nothing] })] },
      { input: SalesOrder, set: null, leaves: [rec(DecisionRecord, { ...asked, reasons: [target, brought] })] },
    ],
    notGoodEnough: [{ input: Contract, set: { status: "draft" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [noTarget, brought, ordered] })] }],
    changed: [{ input: Opportunity, set: { pipeline_stage: "lost" }, leaves: [rec(DecisionRecord, { ...asked, candidates: [{ ...keep, why: "It has had little time to learn how to sell the test workshop." }, end], reasons: [target, lost] })] }],
    takenBack: [
      { input: Partner, set: { status: "retired" } },
      { input: SalesOrder, set: { status: "void" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [target, brought] })] },
    ],
  },
};
