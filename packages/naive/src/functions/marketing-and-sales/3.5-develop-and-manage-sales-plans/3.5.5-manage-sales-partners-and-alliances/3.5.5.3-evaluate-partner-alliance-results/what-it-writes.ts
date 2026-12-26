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

const reseller: Partner = { id: "test-reseller", status: "active", party: "test-reseller", kind: "reseller", purpose: "Sells the test workshop to shops we do not reach", agreement: "test-reseller-agreement" };
const term = { id: "test-target", kind: "obligation" as const, on: "them" as const, text: "Bring five new test shops by the end of June", due: "2026-06-30" };
const agreement: Contract = { id: "test-reseller-agreement", status: "issued", title: "Test reseller agreement", counterparty: "test-reseller", contract_type: "reseller", terms: [term] };
const lead: Opportunity = { id: "test-shop-sale", title: "Test workshop for Test Shop", account: "test-shop", pipeline_stage: "won", source: "partner", partner: "test-reseller", created: "2026-04-10T09:00:00Z" };
const own: Opportunity = { id: "test-own-sale", title: "Test workshop for Test Cafe", account: "test-cafe", pipeline_stage: "won", source: "outbound", created: "2026-04-12T09:00:00Z" };
const order: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-shop", opportunity: "test-shop-sale", issue_date: "2026-05-02", lines: [{ id: "test-line-1", description: "Test workshop", quantity: 1 }] };
const shopSale: SalesOrder = { id: "test-shop-sale-1", status: "issued", issue_date: "2026-05-03", lines: [{ id: "test-line-1", description: "Test pencil", quantity: 1 }] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const train = { id: "train-again", label: "Train the partner once more", why: "It is there to sell the test workshop to shops we do not reach, and it may sell more once it knows the workshop better.", proposed_by: agent };
const otherTarget = { id: "agree-other-target", label: "Agree another target with it", why: "A target both sides still believe in gives them something to work toward.", proposed_by: agent };
const firstTarget = { id: "agree-first-target", label: "Agree a first target with it", why: "Neither side can say today what would be enough.", proposed_by: agent };
const asItIs = { id: "as-it-is", label: "Change nothing until the next review", why: "It gives the partner more time before anything is judged again.", proposed_by: agent };
const targetOf = (text: string) => ({ claim: text, kind: "context" as const, citations: [{ ref: "test-reseller-agreement", locator: "terms" }] });
const target = targetOf("The agreement asks it to bring five new test shops by 2026-06-30");
const noTarget = { claim: "No signed agreement on record says what the partner was to reach, so this rests on what it brought", kind: "context" as const };
const brought = { claim: "It brought the sale Test workshop for Test Shop, and that sale was won", kind: "for" as const, citations: [{ ref: "test-shop-sale" }] };
const broughtTwo = { ...brought, claim: "It brought the sale Two test workshops for Test Shop, and that sale was won" };
const nothing = { claim: "No sale on record names this partner", kind: "against" as const };
const ordered = { claim: "The sale to Test Shop became an order that was accepted", kind: "for" as const, citations: [{ ref: "test-order-1" }] };
const disputed = { claim: "The sale to Test Shop became an order that is now in dispute", kind: "against" as const, citations: [{ ref: "test-order-1" }] };
const asked: DecisionRecord = { id: "partner-review-test-reseller-2026-q2", question: "What do we change in how we work with test-reseller until the next review?", status: "open", candidates: [train, otherTarget, asItIs], reasons: [target, brought, ordered] };
const saying = (x: Partial<DecisionRecord>) => [rec(DecisionRecord, { ...asked, ...x })];
const untargeted = saying({ candidates: [train, firstTarget, asItIs], reasons: [noTarget, brought, ordered] }), unsold = saying({ reasons: [target, nothing] }), unordered = saying({ reasons: [target, brought] });
const ten = { terms: [{ ...term, text: "Bring ten new test shops by the end of June" }] };
const decided = { status: "decided" as const, answer: "as-it-is", decided_by: "Test Founder", decided_at: "2026-05-11T09:00:00Z" };

export const specification: Specification = {
  activity: E3_5_5_3,
  says: "At each review of a sales partner, Naive drafts what could be changed until the next one and why, and keeps it as one open decision that a person answers; what the partner sold stays worked out from the sales and the orders, and whether the partnership goes on at all is asked before it renews, by 3.4.2.7.",
  inputs: [
    input(Partner, ["party", "status", "purpose", "agreement"], {
      missing: { answer: "stop", says: "With no partner there is nothing to review. The first partner starts it." },
      notGoodEnough: { answer: "stop", when: "the partner is only proposed", says: "A partner that has not started has no results yet." },
      changed: { answer: "start-again", says: "Another purpose or agreement changes what the partner is judged on, so an open question is drafted again. An answer a person gave stays, and a new proposal waits beside it." },
      takenBack: { answer: "stop", says: "A partner that has ended needs no choice about what comes next." },
    }),
    input(Contract, ["id", "status", "terms"], {
      missing: { answer: "go-on", says: "The partner can still be judged on what it brought. The reasons say that no target is on record, and agreeing a first one becomes a choice." },
      notGoodEnough: { answer: "go-on", when: "the agreement is not signed yet", says: "A draft binds nobody, so its targets are not used and the reasons say so." },
      changed: { answer: "start-again", says: "Other targets change what the partner is held to, so an open question is drafted again. An answer a person gave stays, and a new proposal waits beside it." },
      takenBack: { answer: "go-on", says: "The targets of a void agreement are not used, and the reasons say so." },
    }),
    input(Opportunity, ["partner", "title", "pipeline_stage"], {
      missing: { answer: "go-on", says: "A partner that brought nothing is exactly what the review should show." },
      notGoodEnough: { answer: "go-on", when: "the sale does not name a partner", says: "It cannot be credited to anybody, so it is left out and the others are used." },
      changed: { answer: "start-again", says: "A sale that is won, lost, new or different changes the picture, so an open question is drafted again. An answer a person gave stays, and a new proposal waits beside it." },
      takenBack: { answer: "go-on", says: "A sale that is gone no longer speaks for the partner." },
    }),
    input(SalesOrder, ["opportunity", "status"], {
      missing: { answer: "go-on", says: "The sales the partner brought can be judged before any of them is an order." },
      notGoodEnough: { answer: "go-on", when: "the order does not say which sale it came from", says: "It cannot be credited to the partner, so it is left out and the others are used." },
      changed: { answer: "start-again", says: "A disputed or finished order changes the picture, so an open question is drafted again. An answer a person gave stays, and a new proposal waits beside it." },
      takenBack: { answer: "go-on", says: "A void order does not count for the partner." },
    }),
  ],
  notYet: [{ input: PartnerAgreement, meanwhile: "The targets are read from the terms of the contract the partner names. Later the signed term is read from the partner agreement, and the figure and the day from each goal it lists. This activity writes neither." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["partner-review-"] }), DecisionRecord, {
    id: { by: "code", from: ["partner.party"], says: "It starts with partner-review, then the partner, the year and the quarter, so each review asks once." },
    question: { by: "code", from: ["partner.party"], says: "The same question each time, with the partner in it: what we change until the next review." },
    status: { by: "code", from: [], says: "It starts open, and only a person moves it on." },
    candidates: { by: "worker", from: ["partner.purpose", "contract.terms[].text"], says: "Two or three things that could be done until the next review, such as more training, another target or no change, each with its reason. Keeping, widening, narrowing or leaving the partnership is never among them: 3.4.2.7 asks that once before it renews." },
    reasons: { by: "worker", from: ["opportunity.title", "opportunity.pipeline_stage", "sales-order.status", "contract.terms[].text", "contract.terms[].due"], says: "What speaks for and against the partner, each with the record it rests on and no worked out total." },
  }, { fields: ["candidates", "reasons"], until: "a person has answered it", after: { field: "proposed", says: "An answer a person gave stays as it is. The id of the option that fits now waits here until a person takes it or leaves it. An option that is new is first added to the candidates, and none is taken off." } })],
  closes: [],
  example: {
    now: "2026-05-11T09:00:00Z",
    business: [rec(Partner, reseller), rec(Contract, agreement), rec(Opportunity, lead), rec(Opportunity, own), rec(SalesOrder, order), rec(SalesOrder, shopSale)],
    leaves: [rec(DecisionRecord, asked)],
    missing: [
      { input: Partner, set: null },
      { input: Contract, set: null, leaves: untargeted },
      { input: Opportunity, set: null, leaves: unsold },
      { input: SalesOrder, set: null, leaves: unordered },
    ],
    notGoodEnough: [
      { input: Partner, set: { status: "proposed" } },
      { input: Contract, set: { status: "draft" }, leaves: untargeted },
      { input: Opportunity, set: { partner: undefined }, leaves: unsold },
      { input: SalesOrder, set: { opportunity: undefined }, leaves: unordered },
    ],
    changed: [
      { input: Partner, set: { purpose: "Sells the test workshop to test schools" }, leaves: saying({ candidates: [{ ...train, why: "It is there to sell the test workshop to test schools, and it may sell more once it knows the workshop better." }, otherTarget, asItIs] }) },
      { input: Contract, set: ten, leaves: saying({ reasons: [targetOf("The agreement asks it to bring ten new test shops by 2026-06-30"), brought, ordered] }) },
      { input: Opportunity, set: { title: "Two test workshops for Test Shop" }, leaves: saying({ reasons: [target, broughtTwo, ordered] }) },
      { input: SalesOrder, set: { status: "disputed" }, leaves: saying({ reasons: [target, brought, disputed] }) },
    ],
    takenBack: [
      { input: Partner, set: { status: "retired" } },
      { input: Contract, set: { status: "void" }, leaves: untargeted },
      { input: Opportunity, set: null, leaves: unsold },
      { input: SalesOrder, set: { status: "void" }, leaves: unordered },
    ],
    answered: [{ record: DecisionRecord, set: decided, then: { input: Contract, set: ten, leaves: [rec(DecisionRecord, { ...asked, ...decided, proposed: { answer: "train-again", drafted_by: agent } })] } }],
  },
};
