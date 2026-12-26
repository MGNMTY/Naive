// What 3.4.2.7 "Develop partner and alliance management strategies" is to write. It is specified and not built: the
// element writes nothing, so a partnership comes up for renewal and nobody is asked whether to keep it.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E3_4_2_7 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const shop: Partner = { id: "test-corner-shop", status: "active", party: "test-corner-shop", kind: "reseller", purpose: "Sell test jam to families near the test school", owner: "test-founder", agreement: "test-shop-agreement", renews_on: "2026-12-31" };
const agreement: Contract = { id: "test-shop-agreement", status: "issued", title: "Test shop agreement", counterparty: "test-corner-shop", contract_type: "reseller", renewal: "automatic", notice_days: 30 };
const rival: Risk = { id: "test-rival-jam", title: "The test corner shop gives our shelf to a rival jam", cause: "The rival offers a larger margin", consequence: "The business loses its sales in that shop", category: "strategic", owner: "test-founder", likelihood: { low: 0.1, high: 0.3 }, impact: { low: 200, high: 900, currency: "EUR", estimate: { basis: "A year of test sales", by: "test-founder" } }, treatment: "reduce", treatment_plan: "Agree a tasting day each season", status: "open", review_date: "2026-10-01", related: ["relationships/partners/test-corner-shop"] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const purpose = { claim: "The partnership is there to sell test jam to families near the test school.", kind: "context" as const, citations: [{ ref: "relationships/partners/test-corner-shop.json" }] };
const shelf = { claim: "The shop may give our shelf to a rival jam. The answer to that is a tasting day each season.", kind: "against" as const, citations: [{ ref: "legal/risks/test-rival-jam.json" }] };
const renewal: DecisionRecord = {
  id: "alliance-renewal-test-corner-shop", question: "What should happen to the partnership with test-corner-shop when it comes up for renewal on 2026-12-31?", status: "open",
  options: ["Keep it as it is", "Widen it", "Narrow it", "Leave it"], due: "2026-12-01T00:00:00Z",
  reasons: [purpose, shelf], provenance: { drafted_by: agent },
};
const atRenewal: DecisionRecord = { ...renewal, due: "2026-12-31T00:00:00Z" };

export const specification: Specification = {
  activity: E3_4_2_7,
  says: "Planning how a partnership goes on opens a decision for a person before each renewal: keep it, widen it, narrow it or leave it, with the reasons and the last day to choose.",
  inputs: [
    input(Partner, ["party", "purpose", "renews_on", "status"], {
      missing: { answer: "stop", says: "With no partner there is no partnership to keep, change or leave." },
      notGoodEnough: { answer: "ask-its-maker", days: 14, when: "the partner has no renewal date", says: "The choice is tied to that day, so whoever holds the relationship is asked for it." },
      changed: { answer: "start-again", says: "A new renewal date moves the last day of a question that is still open. A choice already made stands, and a new version waits beside it." },
      takenBack: { answer: "stop", says: "A partnership that has ended does not come up for renewal." },
    }),
    input(Contract, ["counterparty", "notice_days", "status"], {
      missing: { answer: "go-on", says: "A partnership can run with nothing signed. The last day to choose is then the renewal date itself." },
      notGoodEnough: { answer: "go-on", when: "the contract does not say how much notice is needed", says: "The renewal date is used, because a guessed notice would look like a fact." },
      changed: { answer: "start-again", says: "Other days of notice move the last day of an open question. A choice already made stands, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A void contract asks for no notice, so the renewal date is used." },
    }),
    input(Risk, ["title", "treatment_plan", "related", "status"], {
      missing: { answer: "go-on", says: "The choice has to be made with or without a risk on record. The reason that rests on it is left out." },
      notGoodEnough: { answer: "go-on", when: "the risk has no plan for handling it", says: "The risk is named, with the words that no answer to it is recorded." },
      changed: { answer: "start-again", says: "The reasons of an open question are drafted again. A choice already made stands, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A closed risk is no longer a reason." },
    }),
  ],
  notYet: [{ input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "The partner record says what the partnership is for and when it renews. It is read here and never written." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["alliance-renewal-"] }), DecisionRecord, {
    id: { by: "code", from: ["partner.party"], says: "One open question for each partner that comes up for renewal." },
    question: { by: "code", from: ["partner.party", "partner.renews_on"], says: "One fixed question, with the partner and the renewal date in it." },
    status: { by: "code", from: [], says: "Open. Only a person chooses." },
    options: { by: "code", from: [], says: "The same four each time: keep, widen, narrow or leave." },
    due: { by: "code", from: ["partner.renews_on", "contract.counterparty", "contract.notice_days"], says: "The renewal date less the days of notice the contract with that partner asks for." },
    reasons: { by: "worker", from: ["partner.purpose", "risk.title", "risk.treatment_plan", "risk.related"], says: "What the partnership is for, and each open risk that names the partner with the answer to it." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  })],
  stillNeeds: [{ type: "partner-agreement", says: "The stages the partnership is to go through and what opens each, what would set off winding it down, and what then happens to shared customers and stock." }],
  closes: ["The choice at renewal: keep as is, widen, narrow or leave, and when it must be made"],
  example: {
    business: [rec(Partner, shop), rec(Contract, agreement), rec(Risk, rival)],
    leaves: [rec(DecisionRecord, renewal)],
    missing: [
      { input: Partner, set: null },
      { input: Contract, set: null, leaves: [rec(DecisionRecord, atRenewal)] },
      { input: Risk, set: null, leaves: [rec(DecisionRecord, { ...renewal, reasons: [purpose] })] },
    ],
    notGoodEnough: [
      { input: Partner, set: { renews_on: undefined } },
      { input: Contract, set: { notice_days: undefined }, leaves: [rec(DecisionRecord, atRenewal)] },
    ],
    changed: [{ input: Contract, set: { notice_days: 60 }, leaves: [rec(DecisionRecord, { ...renewal, due: "2026-11-01T00:00:00Z" })] }],
    takenBack: [
      { input: Partner, set: { status: "retired" } },
      { input: Contract, set: { status: "void" }, leaves: [rec(DecisionRecord, atRenewal)] },
    ],
  },
};
