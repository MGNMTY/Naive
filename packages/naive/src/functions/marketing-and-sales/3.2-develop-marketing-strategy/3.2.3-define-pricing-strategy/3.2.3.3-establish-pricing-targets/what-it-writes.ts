// What 3.2.3.3 "Establish pricing targets" is to write. It is specified and not built: the element names a pricing
// decision that has no module, so today nobody is asked what price each product or service should aim for.
//
// It asks nothing of its own. It adds the target prices (`outcomes`) to the one decision `pricing-strategy`, which 3.2.3.2
// makes, put off, with the sets of rules, and which 3.2.3.4 finishes and opens. The test record is the one 3.2.3.2 leaves.
import { modify } from "../../../../../engine/program/acts.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { PricingAnalysis } from "../../../../shared/owed.ts";
import { E3_2_3_3 } from "../../../handles.ts";
import { TEST_NOW, input, rec, writes, type Rec, type Specification } from "../../../what-an-activity-writes.ts";
import { specification as rules, writtenFor } from "../3.2.3.2-establish-guidelines-for-applying-pricing-and-discounting-of-products-services/what-it-writes.ts";

const bread: Product = { id: "test-bread", name: "Test bread", description: "A loaf baked the same morning", status: "live" };
const cake: Product = { id: "test-cake", name: "Test cake", description: "A cake nobody has baked yet", status: "idea" };
const lesson: ServiceOffer = { id: "test-class", name: "Test class", outcome: "The buyer can bake a loaf at home", includes: ["Two hours in the test kitchen"], price_model: "fixed", price: 40, currency: "USD", status: "offered" };
const tested: ValidationPricing = { venture: "test-business", product: "test-bread", model: "one-time", buyer: "The owner of a test cafe", points: [{ name: "Loaf", amount: 5, cost: 3, currency: "USD" }], evidence: [] };
const rival: Competitor = { id: "test-rival", name: "Test rival", kind: "competitor", offering: "Loaves for cafes", price: { text: "6 USD a loaf", read: "2026-02-20" } };

type Outcomes = NonNullable<DecisionRecord["outcomes"]>;
const asks = " Test rival asks 6 USD a loaf.";
/** What each set of rules aims for on bread, at a tested price and a cost. */
const covered = (name: string, price: number, beside: string): Outcomes => [{ id: "cover-the-cost-test-bread", projected: `Under cover-the-cost, ${name} aims for ${price} USD a loaf, the price buyers were tested at.${beside}`, evidence: ["validation-pricing", ...(beside ? ["test-rival"] : [])] }];
const first = (name: string, price: number, cost: number): Outcomes => [{ id: "win-first-orders-test-bread", projected: `Under win-first-orders, a first order of ${name} aims for its cost of ${cost} USD a loaf, and every later one for ${price} USD.`, evidence: ["validation-pricing"] }];
const loaf = (name = "Test bread", price = 5, cost = 3, beside = asks): Outcomes => [...covered(name, price, beside), ...first(name, price, cost)];
const unpriced: Outcomes = [{ id: "test-bread", projected: `No price to aim for yet: what Test bread costs is not on record.${asks}`, evidence: ["test-rival"] }];
const session = (price = 40): Outcomes => [{ id: "test-class", projected: `Under every set of rules, Test class stays at the ${price} USD it asks now. Its cost and what buyers would pay are not on record, so it is not checked against the rules.`, evidence: ["test-class"] }];
/** The decision as 3.2.3.2 left it, with these targets on it and whatever else has changed since. */
const left = (outcomes: Outcomes, since: Readonly<Record<string, unknown>> = {}): readonly Rec[] => rules.example.leaves.map((r) => ({ ...r, value: { ...r.value, ...since, outcomes } }));
const whole: Outcomes = [...loaf(), ...session()];
const coverOnly = { candidates: rules.example.leaves.flatMap((r) => (r.value as DecisionRecord).candidates ?? []).filter((c) => c.id === "cover-the-cost") };
/** Opened by 3.2.3.4 and then put off by a person, who took the looser set off the table. */
const putOff = { ...coverOnly, status: "deferred", reasons: [{ claim: "Test bread sells for 4 USD a loaf today", kind: "context", citations: [writtenFor(TEST_NOW)] }] };
/** The targets for the one set that is left. The model has them ready, and a question a person answered or put off is not given them. */
const redone = left([...covered("Test bread", 5, asks), ...session()]);
const answered = { status: "decided", answer: "cover-the-cost" };

export const specification: Specification = {
  activity: E3_2_3_3,
  says: "To the one decision on the pricing strategy, Naive adds the price each product and service would aim for under each set of rules; where no price can be named it says what is missing, so nothing holds up the rest, and a price goes on the price list only once a person has chosen.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "candidates", "reasons"], {
      missing: { answer: "wait", days: 14, says: "A target follows from the rules it has to keep to, so it waits for 3.2.3.2 to draw them up and says so after 14 days." },
      notGoodEnough: { answer: "wait", days: 14, when: "it holds no set of rules yet", says: "It is treated as missing." },
      changed: { answer: "start-again", says: "The targets are worked out again for the rules now on offer, as long as nobody has answered. Once a person has answered, the targets they saw stay as they are. So do those of a question a person put off, until they take it up: it is deferred, and its first reason names the time its rules were drawn up." },
      takenBack: { answer: "stop", says: "A person who withdrew the question wants no targets for it." },
    }),
    input(Product, ["id", "name", "status"], {
      missing: { answer: "go-on", says: "A business may sell only services, so targets are set for those alone. With neither, there is nothing to price and the decision stays put off." },
      notGoodEnough: { answer: "go-on", when: "the product is only an idea", says: "It needs no price yet, so it is left out until it is being built." },
      changed: { answer: "start-again", says: "The targets of an unanswered decision are written again under the new name. Ones a person has answered stay." },
      takenBack: { answer: "go-on", says: "A retired product needs no target price. The others still get theirs." },
    }),
    input(ServiceOffer, ["id", "name", "price", "currency", "status"], {
      missing: { answer: "go-on", says: "A business may sell only products, so targets are set for those alone." },
      notGoodEnough: { answer: "go-on", when: "it is quoted for each client and has no price", says: "It has no one price to aim for, so it is left out and the rules alone hold for it." },
      changed: { answer: "start-again", says: "The price asked now is where its target starts from, so an unanswered decision gets the new one. Targets a person has answered stay." },
      takenBack: { answer: "go-on", says: "A retired service needs no target price. The others still get theirs." },
    }),
    input(ValidationPricing, ["product", "points"], {
      missing: { answer: "go-on", says: "The product's line says that its cost is not on record, and gives no price to aim for. The other targets go on." },
      notGoodEnough: { answer: "go-on", when: "it has no price point with a cost", says: "It is treated as missing, because nobody could tell whether a price keeps to the rule on cost." },
      changed: { answer: "start-again", says: "A new tested price or cost moves the target of an unanswered decision. Targets a person has answered stay." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(Competitor, ["name", "price"], {
      missing: { answer: "go-on", says: "The tested price and its cost settle the target, so it is given without a rival's price beside it." },
      notGoodEnough: { answer: "go-on", when: "no price is published, or the day it was read is not known", says: "A price nobody can date is not set beside the target." },
      changed: { answer: "start-again", says: "The rival's new price replaces the old one beside the targets of an unanswered decision. Ones a person has answered stay." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: PricingAnalysis, meanwhile: "It reads the tested prices, their costs and the rivals' prices itself, which is what the analysis is worked out from." }],
  writes: [writes(modify(DecisionRecord, ["outcomes"], { ids: ["pricing-strategy"] }), DecisionRecord, {
    outcomes: { by: "worker", from: ["decision-record.candidates[].label", "product.name", "service-offer.name", "service-offer.price", "validation-pricing.points[].amount", "validation-pricing.points[].cost", "competitor.price.text"], says: "One line for each product under each set of rules, or one line for all sets when the target is the same, naming the set, the price to aim for and the records it rests on. Code gives the prices and costs, refuses a price that no record holds or that breaks the rule on cost, and stores no margin. It writes only while nobody has answered or put the question off." },
  })],
  closes: ["The target price itself, before it is approved"],
  example: {
    business: [...rules.example.leaves, rec(Product, bread), rec(Product, cake), rec(ServiceOffer, lesson), rec(ValidationPricing, tested), rec(Competitor, rival)],
    leaves: left(whole),
    missing: [
      { input: DecisionRecord, set: null },
      { input: Product, set: null, leaves: left(session()) },
      { input: ServiceOffer, set: null, leaves: left(loaf()) },
      { input: ValidationPricing, set: null, leaves: left([...unpriced, ...session()]) },
      { input: Competitor, set: null, leaves: left([...loaf("Test bread", 5, 3, ""), ...session()]) },
    ],
    notGoodEnough: [
      { input: DecisionRecord, set: { candidates: undefined } },
      { input: Product, set: { status: "idea" }, leaves: left(session()) },
      { input: ServiceOffer, set: { price: null }, leaves: left(loaf()) },
      { input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 5, currency: "USD" }] }, leaves: left([...unpriced, ...session()]) },
      { input: Competitor, set: { price: { text: "No price is published" } }, leaves: left([...loaf("Test bread", 5, 3, ""), ...session()]) },
    ],
    changed: [
      { input: DecisionRecord, set: coverOnly, leaves: left([...covered("Test bread", 5, asks), ...session()], coverOnly) },
      { input: DecisionRecord, set: { ...answered, ...coverOnly }, modelSays: redone, leaves: left(whole, { ...answered, ...coverOnly }) },
      { input: DecisionRecord, set: putOff, modelSays: redone, leaves: left(whole, putOff) },
      { input: Product, set: { name: "Test rye" }, leaves: left([...loaf("Test rye"), ...session()]) },
      { input: ServiceOffer, set: { price: 45 }, leaves: left([...loaf(), ...session(45)]) },
      { input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 7, cost: 4, currency: "USD" }] }, leaves: left([...loaf("Test bread", 7, 4), ...session()]) },
      { input: Competitor, set: { price: { text: "8 USD a loaf", read: "2026-03-01" } }, leaves: left([...loaf("Test bread", 5, 3, " Test rival asks 8 USD a loaf."), ...session()]) },
    ],
    takenBack: [
      { input: DecisionRecord, set: { status: "withdrawn" } },
      { input: Product, set: { status: "retired" }, leaves: left(session()) },
      { input: ServiceOffer, set: { status: "retired" }, leaves: left(loaf()) },
      { input: ValidationPricing, set: null, leaves: left([...unpriced, ...session()]) },
      { input: Competitor, set: null, leaves: left([...loaf("Test bread", 5, 3, ""), ...session()]) },
    ],
  },
};
