// What 3.5.3.3 "Review RFP/RFQ request" writes. It starts the one question of whether to bid, and 3.5.3.5 adds the
// choices and puts it to a person.
import { create } from "../../../../../engine/program/acts.ts";
import { CustomerRequirement } from "../../../../../records/types/customer-requirement.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";
import { E3_5_3_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const sale: Opportunity = {
  id: "test-school-bread", title: "Daily bread for the test school", pipeline_stage: "qualified", source: "inbound", created: "2026-03-02",
  qualification: { pain: "Its test supplier stops in June", decision_criteria: "Bread before 7:30 each school day, and a loaf without gluten" },
  pursuit: { call: "pursue", reason: "A school orders every day", by: "test-founder", decided_on: "2026-03-02" },
  solicitation: { kind: "rfq", reference: "TEST-14", due_at: "2026-04-10T12:00:00Z", documents: ["sales/test-request-14.pdf"] },
};
/** A person has turned this one down already, so nothing is asked about it. */
const refused: Opportunity = { id: "test-cafe-cakes", title: "Cakes for the test cafe", pipeline_stage: "lead", source: "inbound", created: "2026-03-01", pursuit: { call: "decline" }, solicitation: { kind: "rfq", reference: "TEST-9" } };
const early: ProductCapability = { id: "test-early-delivery", name: "Test delivery before 7:00", product: "test-bread", kind: "capability", parent: "test-delivery", owner: "test-delivery-agent", status: "live" };
const oven: Risk = {
  id: "test-one-oven", title: "The only test oven breaks down", cause: "It is old", consequence: "No bread is baked that day", category: "operational", owner: "founder",
  likelihood: { low: 0.05, high: 0.2 }, impact: { low: 200, high: 900, currency: "USD", estimate: { basis: "Two lost days in the test year", by: "founder" } },
  treatment: "reduce", status: "open", review_date: "2026-06-01",
};

type Reason = NonNullable<DecisionRecord["reasons"]>[number];
const request = "sales/opportunities/test-school-bread.json", capabilityAt = "product/capabilities/test-early-delivery.json", asked = { ref: request, locator: "qualification.decision_criteria" };
const strong: Reason = { claim: "We already deliver before 7:00, and the test school asks for bread before 7:30.", kind: "for", citations: [asked, { ref: capabilityAt }] };
const earlier: Reason = { ...strong, claim: "We already deliver before 6:30, and the test school asks for bread before 7:30." };
const notYetLive: Reason = { claim: "Delivery before 7:00 is still being set up, and the test school asks for bread before 7:30.", kind: "against", citations: [asked, { ref: capabilityAt, locator: "status" }] };
const unknown: Reason = { claim: "Nothing on record says that we can deliver before 7:30, which the test school asks for.", kind: "against", citations: [asked] };
const noLoaf: Reason = { claim: "Nothing on record says that we can bake a loaf without gluten, which the test school asks for.", kind: "against", citations: [asked] };
const danger = (claim: string): Reason => ({ claim, kind: "against", citations: [{ ref: "legal/risks/test-one-oven.json" }] });
const noOven = danger("If the only test oven breaks down, no bread is baked that day.");
const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const question: DecisionRecord = {
  id: "bid-or-not-test-school-bread", question: "We already chose to pursue this sale: Daily bread for the test school. Do we also bid on its formal request TEST-14, for all it asks and by the day it sets?",
  decides: { record: "opportunity", path: request }, due: "2026-04-10T12:00:00Z", status: "deferred", reasons: [strong, noLoaf, noOven], provenance: { drafted_by: agent },
};
const because = (...reasons: Reason[]) => [rec(DecisionRecord, { ...question, reasons })];

export const specification: Specification = {
  activity: E3_5_3_3,
  says: "When a buyer we already chose to pursue sends a formal request for an offer, reviewing it starts one question, whether to bid on that request, and keeps on the decision where our answer is strong, where it is weak and the day the offer is due; the question is held back until the check against our plans (3.5.3.5) has added the choices and puts it to a person.",
  inputs: [
    input(Opportunity, ["id", "title", "pursuit", "solicitation", "qualification", "pipeline_stage"], {
      missing: { answer: "stop", says: "With no sale on record there is no request to review. The next run after the first request has something to do." },
      notGoodEnough: { answer: "stop", when: "the sale carries no formal request for an offer, or nobody has said yet that we pursue it", says: "A buyer who only asks for a price gets a quote. Whether to pursue the sale at all is settled on the sale itself (3.5.1.4), and this starts once that says to pursue it." },
      changed: { answer: "start-again", says: "A buyer's amendment can move the due day or what is asked, so the reasons and the day are brought up to date until a person has answered." },
      takenBack: { answer: "stop", says: "When the sale is lost, or a person has turned it down, there is nothing to bid for." },
    }),
    input(ProductCapability, ["name", "status"], {
      missing: { answer: "go-on", says: "The buyer's due day does not wait for our own list, so the review goes on and says plainly that nothing on record shows we can do it." },
      notGoodEnough: { answer: "go-on", when: "the capability is still being built", says: "It is counted as a weakness until it is live, because the buyer would rely on it." },
      changed: { answer: "start-again", says: "What we can do is half of every strength and weakness, so the reasons are drawn up again until a person has answered." },
      takenBack: { answer: "go-on", says: "A retired capability no longer answers anything in the request, so it is left out." },
    }),
    input(Risk, ["title", "consequence", "status", "review_date"], {
      missing: { answer: "go-on", says: "The strengths and weaknesses still hold with no risk on record, so the question is started without one." },
      notGoodEnough: { answer: "go-on", when: "the risk is past its review date", says: "It still says what could go wrong, so it is cited, and the reason says since when a new look is due." },
      changed: { answer: "start-again", says: "A risk that grows or shrinks changes the case against, so the reasons are drawn up again until a person has answered." },
      takenBack: { answer: "go-on", says: "A closed risk no longer counts against the bid, so it is left out." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["bid-or-not"] }), DecisionRecord, {
    id: { by: "code", from: ["opportunity.id"], says: "It starts with bid-or-not, then the sale, so each sale is asked about once and 3.5.3.5 finds the same question." },
    question: { by: "code", from: ["opportunity.title", "opportunity.solicitation.reference"], says: "Always the same question. It says that the sale is already pursued, and asks only what the formal request adds: whether we bid for all it asks and by its day." },
    decides: { by: "code", from: ["opportunity.id"], says: "The sale the question is about." },
    due: { by: "code", from: ["opportunity.solicitation.due_at"], says: "The moment offers close, as the buyer gave it. Left out when the buyer gave none." },
    reasons: { by: "worker", from: ["opportunity.qualification.decision_criteria", "product-capability.name", "product-capability.status", "risk.title", "risk.consequence", "risk.review_date"], says: "Each strength as a reason for and each weakness as a reason against, citing the record it rests on. No other activity writes the reasons of this decision." },
    status: { by: "code", from: [], says: "Deferred, so nobody is asked before the choices are there. 3.5.3.5 moves it to open and owns it from then on, and this activity never sets it again." },
    provenance: { by: "code", from: [], says: "That an agent drafted the wording." },
  }, {
    fields: ["reasons", "due"], until: "a person has answered the question",
    after: { field: "proposed", says: "The answer stands. If what it rested on has changed, the id of the choice that fits now, one of the two 3.5.3.5 added, waits here, and a person approves it or not. What changed is read on the records the reasons cite." },
  })],
  toBeBuilt: [
    { record: CustomerRequirement, says: "Every requirement in the request, one record for each, with the request it stands in and its number there (source.document, source.number) and the sale (opportunity)." },
    { record: ServiceSolution, says: "For each requirement, whether we meet it fully, partly or not (meets[].requirement, meets[].met)." },
  ],
  closes: ["Where our answer is strong and where it is weak overall"],
  example: {
    business: [rec(Opportunity, sale), rec(Opportunity, refused), rec(ProductCapability, early), rec(Risk, oven)],
    leaves: [rec(DecisionRecord, question)],
    missing: [
      { input: Opportunity, set: null },
      { input: ProductCapability, set: null, leaves: because(unknown, noLoaf, noOven) },
      { input: Risk, set: null, leaves: because(strong, noLoaf) },
    ],
    notGoodEnough: [
      { input: Opportunity, set: { solicitation: undefined } },
      { input: Opportunity, set: { pursuit: undefined } },
      { input: ProductCapability, set: { status: "building" }, leaves: because(notYetLive, noLoaf, noOven) },
      { input: Risk, set: { review_date: "2026-02-01" }, leaves: because(strong, noLoaf, danger("If the only test oven breaks down, no bread is baked that day. A new look at this risk is due since 2026-02-01.")) },
    ],
    changed: [
      { input: Opportunity, set: { solicitation: { ...sale.solicitation, due_at: "2026-04-17T12:00:00Z" } }, leaves: [rec(DecisionRecord, { ...question, due: "2026-04-17T12:00:00Z" })] },
      { input: ProductCapability, set: { name: "Test delivery before 6:30" }, leaves: because(earlier, noLoaf, noOven) },
      { input: Risk, set: { consequence: "No bread is baked for two days" }, leaves: because(strong, noLoaf, danger("If the only test oven breaks down, no bread is baked for two days.")) },
    ],
    takenBack: [
      { input: Opportunity, set: { pipeline_stage: "lost" } },
      { input: Opportunity, set: { pursuit: { call: "decline" } } },
      { input: ProductCapability, set: { status: "retired" }, leaves: because(unknown, noLoaf, noOven) },
      { input: Risk, set: { status: "closed" }, leaves: because(strong, noLoaf) },
    ],
    answered: [(() => {
      // The choices are there because 3.5.3.5 added them before a person was asked.
      const choices = [{ id: "bid", label: "Bid", proposed_by: agent }, { id: "do-not-bid", label: "Do not bid", proposed_by: agent }];
      const set = { status: "decided" as const, candidates: choices, answer: "bid", decided_by: "Test Person", decided_at: "2026-03-20T09:00:00Z", provenance: { drafted_by: agent, approved_by: "Test Person", approved_at: "2026-03-20T09:00:00Z" } };
      const proposed = { answer: "do-not-bid", drafted_by: agent };
      return { record: DecisionRecord, set, then: { input: ProductCapability, set: { status: "retired" }, now: "2026-03-23T09:00:00Z", leaves: [rec(DecisionRecord, { ...question, ...set, proposed })] } };
    })()],
  },
};
