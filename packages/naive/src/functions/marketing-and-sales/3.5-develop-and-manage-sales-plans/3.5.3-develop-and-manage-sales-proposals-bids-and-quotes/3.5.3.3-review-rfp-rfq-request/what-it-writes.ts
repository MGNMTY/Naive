// What 3.5.3.3 "Review RFP/RFQ request" is to write. It is specified and not built: the element still writes nothing, so
// nobody is ever asked whether to bid. It opens that one question, and 3.5.3.5 adds the choices to the same record.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E3_5_3_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02",
  qualification: { pain: "Its test supplier stops in June", decision_criteria: "Bread before 7:30 each school day, and a loaf without gluten" },
  solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-10T12:00:00Z", documents: ["sales/test-request-14.pdf"] },
};
const early: ProductCapability = { id: "test-early-delivery", name: "Test delivery before 7:00", product: "test-bread", kind: "capability", parent: "test-delivery", owner: "test-delivery-agent", status: "live" };
const oven: Risk = {
  id: "test-one-oven", title: "The only test oven breaks down", cause: "It is old", consequence: "No bread is baked that day", category: "operational", owner: "founder",
  likelihood: { low: 0.05, high: 0.2 }, impact: { low: 200, high: 900, currency: "USD", estimate: { basis: "Two lost days in the test year", by: "founder" } },
  treatment: "reduce", status: "open", review_date: "2026-06-01",
};

type Reasons = NonNullable<DecisionRecord["reasons"]>;
const request = "sales/opportunities/test-school-bread.json";
const strong: Reasons[number] = { claim: "We already deliver before 7:00, and the test school asks for bread before 7:30.", kind: "for", citations: [{ ref: request, locator: "qualification.decision_criteria" }, { ref: "product/capabilities/test-early-delivery.json" }] };
const unknown: Reasons[number] = { claim: "Nothing on record says whether we can deliver before 7:30, which the test school asks for.", kind: "against", citations: [{ ref: request, locator: "qualification.decision_criteria" }] };
const weak: Reasons[number] = { claim: "The test school asks for a loaf without gluten, and we bake none.", kind: "against", citations: [{ ref: request, locator: "qualification.decision_criteria" }] };
const danger: Reasons[number] = { claim: "With one test oven, a breakdown would leave the school without bread for a day.", kind: "against", citations: [{ ref: "legal/risks/test-one-oven.json" }] };
const question: DecisionRecord = {
  id: "bid-or-not-test-school-bread", question: "Do we bid for this work: Daily bread for the test school?", decides: { record: "opportunity", path: request },
  due: "2026-04-10T12:00:00Z", status: "open", reasons: [strong, weak, danger], provenance: { drafted_by: { kind: "agent", id: "marketing-and-sales-agent" } },
};

export const specification: Specification = {
  activity: E3_5_3_3,
  says: "When a buyer sends a formal request for an offer, reviewing it opens one question for a person, whether to bid, and keeps on that decision where our answer is strong, where it is weak and the day the offer is due; checking the bid against our plans (3.5.3.5) then adds the choices to the same decision.",
  inputs: [
    input(Opportunity, ["id", "title", "solicitation", "qualification", "pipeline_stage"], {
      missing: { answer: "stop", says: "With no sale on record there is no request to review. It starts when one is written." },
      notGoodEnough: { answer: "stop", when: "the sale carries no formal request for an offer", says: "A buyer who only asks for a price gets a quote, and whether to pursue that sale is judged on the opportunity itself, so there is no bid to decide." },
      changed: { answer: "start-again", says: "A buyer's amendment can move the due day or what is asked, so the open question is brought up to date. A question a person has answered stays as it is, and a new one is opened beside it." },
      takenBack: { answer: "stop", says: "When the sale is lost or the request is withdrawn there is nothing to bid for." },
    }),
    input(ProductCapability, ["name", "status", "summary"], {
      missing: { answer: "go-on", says: "The buyer's due day does not wait for our own list, so the review goes on and says plainly that nothing on record shows we can do it." },
      notGoodEnough: { answer: "go-on", when: "the capability is still being built", says: "It is counted as a weakness until it is live, because the buyer would rely on it." },
      changed: { answer: "start-again", says: "A capability that goes live can turn a weakness into a strength, so the reasons on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A retired capability no longer answers anything in the request, so it is left out." },
    }),
    input(Risk, ["title", "consequence", "status"], {
      missing: { answer: "go-on", says: "The strengths and weaknesses still hold with no risk on record, so the question is opened without one." },
      notGoodEnough: { answer: "go-on", when: "the risk is past its review date", says: "It still says what could go wrong, so it is cited as it stands and its owner reviews it in their own time." },
      changed: { answer: "start-again", says: "A risk that grows or shrinks changes the case against, so the reasons on an open question are drawn up again." },
      takenBack: { answer: "go-on", says: "A closed risk no longer counts against the bid, so it is left out." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["bid-or-not"] }), DecisionRecord, {
    question: { by: "code", from: ["opportunity.title"], says: "Always the same question, whether to bid, with the title of the sale in it." },
    decides: { by: "code", from: ["opportunity.id"], says: "The sale the question is about." },
    due: { by: "code", from: ["opportunity.solicitation.due_at"], says: "The moment offers close, as the buyer gave it. Left out when the buyer gave none." },
    reasons: { by: "worker", from: ["opportunity.qualification.decision_criteria", "opportunity.solicitation.documents", "product-capability.name", "product-capability.status", "risk.title", "risk.consequence"], says: "Each strength as a reason for and each weakness as a reason against, citing the record it rests on. No other activity writes the reasons of this decision." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    provenance: { by: "code", from: [], says: "That an agent drafted the wording." },
  })],
  stillNeeds: [
    { type: "customer-requirement", says: "Every requirement in the request, under the request's own numbering." },
    { type: "opportunity.answers", says: "For each requirement, whether we meet it fully, partly or not, what is missing, and the capability that answers it." },
  ],
  closes: ["Where our answer is strong and where it is weak overall"],
  example: {
    business: [rec(Opportunity, sale), rec(ProductCapability, early), rec(Risk, oven)],
    leaves: [rec(DecisionRecord, question)],
    missing: [
      { input: Opportunity, set: null },
      { input: ProductCapability, set: null, leaves: [rec(DecisionRecord, { ...question, reasons: [unknown, weak, danger] })] },
      { input: Risk, set: null, leaves: [rec(DecisionRecord, { ...question, reasons: [strong, weak] })] },
    ],
    notGoodEnough: [
      { input: Opportunity, set: { solicitation: undefined } },
      { input: ProductCapability, set: { status: "building" }, leaves: [rec(DecisionRecord, { ...question, reasons: [{ claim: "Delivery before 7:00 is still being set up, and the test school asks for bread before 7:30.", kind: "against", citations: [{ ref: "product/capabilities/test-early-delivery.json", locator: "status" }] }, weak, danger] })] },
    ],
    changed: [{ input: Opportunity, set: { solicitation: { ...sale.solicitation, due_at: "2026-04-17T12:00:00Z" } }, leaves: [rec(DecisionRecord, { ...question, due: "2026-04-17T12:00:00Z" })] }],
    takenBack: [
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: Risk, set: { status: "closed" }, leaves: [rec(DecisionRecord, { ...question, reasons: [strong, weak] })] },
    ],
  },
};
