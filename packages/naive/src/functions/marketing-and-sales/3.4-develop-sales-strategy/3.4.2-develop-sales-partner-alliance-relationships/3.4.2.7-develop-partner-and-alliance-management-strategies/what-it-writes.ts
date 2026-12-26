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

const shop: Partner = { id: "test-corner-shop", status: "active", party: "test-corner-shop", kind: "reseller", purpose: "Sell test jam to families near the test school", owner: "test-founder", renews_on: "2026-12-31" };
/** A publication is no sales partner, so nothing is asked about it. */
const paper: Partner = { id: "test-village-paper", status: "active", party: "test-village-paper", kind: "publication", purpose: "Print test news about the business", owner: "test-founder" };
const agreement: Contract = { id: "test-shop-agreement", status: "issued", title: "Test shop agreement", counterparty: "test-corner-shop", contract_type: "reseller", renewal: "automatic", notice_days: 30 };
const rival: Risk = { id: "test-rival-jam", title: "The test corner shop gives our shelf to a rival jam", cause: "The rival offers a larger margin", consequence: "The business loses its sales in that shop", category: "strategic", owner: "test-founder", likelihood: { low: 0.1, high: 0.3 }, impact: { low: 200, high: 900, currency: "EUR", estimate: { basis: "A year of test sales", by: "test-founder" } }, treatment: "reduce", treatment_plan: "Agree a tasting day each season", status: "open", review_date: "2026-10-01", related: ["relationships/partners/test-corner-shop"] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const inContract = [{ ref: "relationships/contracts/test-shop-agreement.json" }], inRisk = [{ ref: "legal/risks/test-rival-jam.json" }];
const purpose = { claim: "The partnership is there for this: Sell test jam to families near the test school.", kind: "context" as const, citations: [{ ref: "relationships/partners/test-corner-shop.json" }] };
const terms = (days: number) => ({ claim: `The contract renews by itself unless one side gives ${days} days of notice.`, kind: "context" as const, citations: inContract });
const noDays = { claim: "The contract renews by itself, and no record says how many days of notice stop it, so the last day to choose is not known. test-founder holds the partnership and is asked for the days first.", kind: "context" as const, citations: inContract };
const ends = { claim: "The contract does not renew by itself.", kind: "context" as const, citations: inContract };
const nothingSigned = { claim: "No contract in force with this partner is on record.", kind: "context" as const };
const shelf = { claim: "The test corner shop gives our shelf to a rival jam. The plan against it: Agree a tasting day each season.", kind: "against" as const, citations: inRisk };
const noPlan = { ...shelf, claim: "The test corner shop gives our shelf to a rival jam. No plan against it is on record." };
const monthly = { ...shelf, claim: "The test corner shop gives our shelf to a rival jam. The plan against it: Agree a tasting day each month." };
const renewal: DecisionRecord = {
  id: "alliance-renewal-test-corner-shop-2026-12-31", question: "What should happen to the partnership with test-corner-shop when it comes up for renewal on 2026-12-31?", status: "open",
  options: ["Keep it as it is", "Widen it", "Narrow it", "Leave it"], due: "2026-12-01T00:00:00Z",
  reasons: [purpose, terms(30), shelf], provenance: { drafted_by: agent },
};
const unsigned: DecisionRecord = { ...renewal, due: "2026-12-31T00:00:00Z", reasons: [purpose, nothingSigned, shelf] };
const { due: _due, ...undated } = renewal;
const nextYear: DecisionRecord = { ...renewal, id: "alliance-renewal-test-corner-shop-2027-12-31", question: "What should happen to the partnership with test-corner-shop when it comes up for renewal on 2027-12-31?", due: "2027-12-01T00:00:00Z" };
/** The same choice with the new plan, offered beside the one a person made. */
const keepMonthly = { id: "keep-with-new-plan-2026-03-02", label: "Keep it as it is, with this plan against the rival jam: Agree a tasting day each month", why: "The plan the choice rested on was a tasting day each season, and it has changed since.", proposed_by: agent, evidence: ["legal/risks/test-rival-jam.json"] };
/** What a person's choice leaves on the question. */
const chosen = { status: "decided" as const, answer: "Keep it as it is", provenance: { drafted_by: agent, approved_by: "test-founder", approved_at: "2026-03-02T09:00:00Z", phase: "beachhead" as const, wording: "approved" as const } };

export const specification: Specification = {
  activity: E3_4_2_7,
  says: "Planning how a sales partnership goes on opens one decision for a person for each renewal: keep it, widen it, narrow it or leave it, with the reasons and the last day to choose, or the plain words that this day is not known.",
  inputs: [
    input(Partner, ["id", "party", "kind", "purpose", "owner", "renews_on", "status"], {
      missing: { answer: "stop", says: "With no partner there is no partnership to keep, change or leave." },
      notGoodEnough: { answer: "ask-its-maker", days: 14, when: "no sales partner has a renewal date that is still to come", says: "The choice is tied to that day, so whoever holds the relationship is asked for it. When only some partners lack one, they are left out and the others go on. An analyst, a publication or a public body is no sales partner and is left out too." },
      changed: { answer: "start-again", says: "Another renewal date is another renewal, so it gets a question of its own. The earlier question stays, and a person withdraws it if the date was only put right. A new purpose changes the reasons of a question that is still open." },
      takenBack: { answer: "stop", says: "A partnership that has ended does not come up for renewal." },
    }),
    input(Contract, ["counterparty", "contract_type", "renewal", "notice_days", "status"], {
      missing: { answer: "go-on", says: "A partnership can run with nothing signed. Nothing then renews by itself, so the last day to choose is the renewal date." },
      notGoodEnough: { answer: "go-on", when: "it renews by itself, or does not say whether it does, and the days of notice are not known; or it is not signed yet", says: "It may have renewed by the renewal date, so that date is not used and no other is made up. The question opens at once with no last day, and its reasons ask whoever holds the partnership for the days of notice. A contract nobody signed counts as none." },
      changed: { answer: "start-again", says: "Other days of notice, or another way of renewing, change the last day and the reasons of a question that is still open. A choice already made stands." },
      takenBack: { answer: "go-on", says: "A void contract does not renew and asks for no notice, so the renewal date is used." },
    }),
    input(Risk, ["title", "treatment_plan", "related", "status"], {
      missing: { answer: "go-on", says: "The choice has to be made with or without a risk on record. The reason that rests on it is left out." },
      notGoodEnough: { answer: "go-on", when: "the risk has no plan for handling it", says: "The risk is named, with the words that no plan against it is on record." },
      changed: { answer: "start-again", says: "The reasons of an open question are drafted again. A choice already made stands, and new words for it wait beside it when the plan it rests on has changed." },
      takenBack: { answer: "go-on", says: "A closed risk is no longer a reason." },
    }),
  ],
  notYet: [{ input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "The partner record says what the partnership is for, who holds it and when it renews. It is read here and never written." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["alliance-renewal-"] }), DecisionRecord, {
    id: { by: "code", from: ["partner.id", "partner.renews_on"], says: "It starts with alliance-renewal, then the partner and the renewal date, so each renewal is asked once and the next one is asked again." },
    question: { by: "code", from: ["partner.party", "partner.renews_on"], says: "One fixed question, with the partner and the renewal date in it. What to do next after a review is a different question, asked by 3.5.5.3." },
    status: { by: "code", from: [], says: "Open. Only a person chooses." },
    options: { by: "code", from: [], says: "The same four each time: keep, widen, narrow or leave." },
    candidates: { by: "worker", from: ["risk.treatment_plan"], says: "None while the question is open, because the four options are the choices. Once a person has chosen and the plan against a risk has changed, one is added: the same choice with the new plan. Code gives it an id that ends in the day." },
    due: { by: "code", from: ["partner.party", "partner.renews_on", "contract.counterparty", "contract.contract_type", "contract.renewal", "contract.notice_days", "contract.status"], says: "The renewal date less the days of notice in the partner or reseller contract in force with that partner, and the earliest such day when there are several. The renewal date itself when no contract is in force or it does not renew by itself. Left empty when it may renew by itself and the days of notice are not known." },
    reasons: { by: "worker", from: ["partner.purpose", "partner.owner", "contract.renewal", "contract.notice_days", "risk.title", "risk.treatment_plan", "risk.related"], says: "What the partnership is for, how its contract renews, and each open risk that names the partner with the plan against it. Where the days of notice are not known, it says so and names who is asked for them." },
    provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
  }, {
    fields: ["due", "reasons"], until: "a person has chosen",
    after: { field: "proposed", says: "When the plan against a risk has changed, the same choice with the new plan is added to the candidates, and its id waits here. The choice in force stays until a person approves the new words. Days of notice that change after the choice need no new words." },
  })],
  stillNeeds: [{ type: "contract.selling_together", says: "The stages the partnership is to go through and what opens each, what would set off winding it down, and what then happens to shared customers and stock. External Relationships writes contracts, so this activity will ask for them to be put on the contract with that partner." }],
  closes: ["The choice at renewal: keep as is, widen, narrow or leave, and when it must be made"],
  example: {
    business: [rec(Partner, shop), rec(Partner, paper), rec(Contract, agreement), rec(Risk, rival)],
    leaves: [rec(DecisionRecord, renewal)],
    missing: [
      { input: Partner, set: null },
      { input: Contract, set: null, leaves: [rec(DecisionRecord, unsigned)] },
      { input: Risk, set: null, leaves: [rec(DecisionRecord, { ...renewal, reasons: [purpose, terms(30)] })] },
    ],
    notGoodEnough: [
      { input: Partner, set: { renews_on: undefined } },
      { input: Contract, set: { notice_days: undefined }, leaves: [rec(DecisionRecord, { ...undated, reasons: [purpose, noDays, shelf] })] },
      { input: Contract, set: { status: "draft" }, leaves: [rec(DecisionRecord, unsigned)] },
      { input: Risk, set: { treatment_plan: undefined }, leaves: [rec(DecisionRecord, { ...renewal, reasons: [purpose, terms(30), noPlan] })] },
    ],
    changed: [
      { input: Partner, set: { renews_on: "2027-12-31" }, leaves: [rec(DecisionRecord, renewal), rec(DecisionRecord, nextYear)] },
      { input: Contract, set: { notice_days: 60 }, leaves: [rec(DecisionRecord, { ...renewal, due: "2026-11-01T00:00:00Z", reasons: [purpose, terms(60), shelf] })] },
      { input: Contract, set: { renewal: "none" }, leaves: [rec(DecisionRecord, { ...renewal, due: "2026-12-31T00:00:00Z", reasons: [purpose, ends, shelf] })] },
      { input: Risk, set: { treatment_plan: "Agree a tasting day each month" }, leaves: [rec(DecisionRecord, { ...renewal, reasons: [purpose, terms(30), monthly] })] },
    ],
    takenBack: [
      { input: Partner, set: { status: "retired" } },
      { input: Contract, set: { status: "void" }, leaves: [rec(DecisionRecord, unsigned)] },
      { input: Risk, set: { status: "closed" }, leaves: [rec(DecisionRecord, { ...renewal, reasons: [purpose, terms(30)] })] },
    ],
    answered: [
      { record: DecisionRecord, set: chosen, then: { input: Risk, set: { treatment_plan: "Agree a tasting day each month" }, leaves: [rec(DecisionRecord, { ...renewal, ...chosen, candidates: [keepMonthly], proposed: { answer: keepMonthly.id, drafted_by: agent } })] } },
      { record: DecisionRecord, set: chosen, then: { input: Contract, set: { notice_days: 60 }, leaves: [] } },
    ],
  },
};
