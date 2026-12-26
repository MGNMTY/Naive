// What 3.2.3.2 "Establish guidelines for applying pricing and discounting" is to write. It is specified and not built:
// the element names a pricing decision that has no module, so today nobody is asked which rules every price must follow.
import { create } from "../../../../../engine/program/acts.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { PricingAnalysis } from "../../../../shared/owed.ts";
import { E3_2_3_2 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const model: BusinessModel = { venture: "test-business", revenue_streams: [{ name: "Test bread", pricing_model: "one-time" }, { name: "Test classes", pricing_model: "one-time" }] };
const cafes: Segment = { id: "test-cafes", name: "Test cafes", definition: "A cafe that buys bread every day", profile: { price_sensitivity: "high" } };
const tested: ValidationPricing = { venture: "test-business", product: "test-bread", model: "one-time", buyer: "The owner of a test cafe", points: [{ name: "Loaf", amount: 5, cost: 3, currency: "USD" }], evidence: [] };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const cover = { id: "cover-the-cost", label: "Every price covers its full cost. Bread is priced from its cost, classes from what rivals ask. No discount goes over 10 percent.", why: "A loaf leaves little room, so a deeper discount would soon cost more than it brings", proposed_by: by, evidence: ["test-bread", "test-cafes"] };
const loose = { ...cover, id: "win-cafes-first", label: "A first order may be sold at cost. Every later price covers its full cost. No other discount goes over 10 percent.", why: "Cafes weigh price heavily, and a first order lets them try the bread" };
const plain = { ...cover, id: "one-low-limit", label: "Every price covers its full cost, and no discount is given until costs are known.", why: "With no cost on record, nobody can tell which discount loses money", evidence: ["test-cafes"] };
const rules: DecisionRecord = { id: "pricing-rules", question: "Which rules must every price and every discount follow?", status: "open", candidates: [cover, loose], reasons: [{ claim: "Test cafes change what they buy when the price moves", kind: "context", citations: [{ ref: "test-cafes", locator: "profile.price_sensitivity" }] }] };
const noSegment: DecisionRecord = { ...rules, candidates: [{ ...cover, evidence: ["test-bread"] }], reasons: undefined };
const noModel: DecisionRecord = { ...rules, candidates: [{ ...cover, label: "Every price covers its full cost. No discount goes over 10 percent." }, loose] };
const noCost: DecisionRecord = { ...rules, candidates: [plain] };
const calm: DecisionRecord = { ...rules, candidates: [cover], reasons: [{ claim: "Test cafes buy the same when the price moves a little", kind: "context", citations: [{ ref: "test-cafes", locator: "profile.price_sensitivity" }] }] };

export const specification: Specification = {
  activity: E3_2_3_2,
  says: "Naive opens one decision that asks which rules every price and every discount must follow, with two or three sets of rules to choose from, and a person chooses; the prices themselves are asked about one by one in another decision.",
  inputs: [
    input(BusinessModel, ["revenue_streams"], {
      missing: { answer: "go-on", says: "A rule on cost and on the deepest discount holds however the business charges, so the sets are drafted without a rule for each kind of offering." },
      notGoodEnough: { answer: "go-on", when: "it lists no way the business is paid", says: "The rules are drafted for all prices alike." },
      changed: { answer: "start-again", says: "A new way of being paid can need its own rule, so an open question is drawn up again. Rules a person has chosen stand, and a new question waits beside them." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(Segment, ["name", "profile", "status"], {
      missing: { answer: "go-on", says: "The business can hold to its costs before it has split its buyers into groups. No looser set is offered, because nothing says who would need one." },
      notGoodEnough: { answer: "go-on", when: "it does not say how much price matters to the group", says: "The rules are drafted from costs, as if no group were known." },
      changed: { answer: "start-again", says: "How much price matters to a group decides whether a looser set is worth offering, so an open question is drawn up again. Rules a person has chosen stand, and a new question waits beside them." },
      takenBack: { answer: "go-on", says: "A group the business no longer pursues is left out." },
    }),
    input(ValidationPricing, ["product", "points"], {
      missing: { answer: "go-on", says: "The question is still worth asking, and the one set offered holds back every discount until a cost is known." },
      notGoodEnough: { answer: "go-on", when: "a price point has no cost", says: "It is treated as missing, because a limit on discounts rests on the cost." },
      changed: { answer: "start-again", says: "A new cost moves how deep a discount may go, so an open question is drawn up again. Rules a person has chosen stand, and a new question waits beside them." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: PricingAnalysis, meanwhile: "It reads the tested prices and their costs itself, which is what the analysis is worked out from." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["pricing-rules"] }), DecisionRecord, {
    question: { by: "code", from: [], says: "Always the same question. There is one set of pricing rules for the business." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["business-model.revenue_streams[].pricing_model", "segment.profile.price_sensitivity", "validation-pricing.points[].amount", "validation-pricing.points[].cost"], says: "Each a full set of rules: what every price must cover, how each kind of offering is priced, and the deepest discount. Code refuses a set whose deepest discount goes below a known cost and does not say so." },
    reasons: { by: "worker", from: ["segment.profile.price_sensitivity"], says: "What is known of the buyers that bears on the choice, naming the record." },
  })],
  closes: [
    "The principles every price must follow, such as covering its full cost",
    "Which way of setting a price applies to which kind of offering, by cost, demand, life-cycle stage and rival price",
    "The lowest margin and the deepest discount anyone may go to",
  ],
  example: {
    business: [rec(BusinessModel, model), rec(Segment, cafes), rec(ValidationPricing, tested)],
    leaves: [rec(DecisionRecord, rules)],
    missing: [
      { input: BusinessModel, set: null, leaves: [rec(DecisionRecord, noModel)] },
      { input: Segment, set: null, leaves: [rec(DecisionRecord, noSegment)] },
      { input: ValidationPricing, set: null, leaves: [rec(DecisionRecord, noCost)] },
    ],
    notGoodEnough: [{ input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 5, currency: "USD" }] }, leaves: [rec(DecisionRecord, noCost)] }],
    changed: [{ input: Segment, set: { profile: { price_sensitivity: "low" } }, leaves: [rec(DecisionRecord, calm)] }],
    takenBack: [{ input: Segment, set: { status: "retired" }, leaves: [rec(DecisionRecord, noSegment)] }],
  },
};
