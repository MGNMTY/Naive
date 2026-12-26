// What 3.2.3.3 "Establish pricing targets" is to write. It is specified and not built: the element names a pricing
// decision that has no module, so today nobody is asked what price each product or service should aim for.
import { create } from "../../../../../engine/program/acts.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { PricingAnalysis } from "../../../../shared/owed.ts";
import { E3_2_3_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const bread: Product = { id: "test-bread", name: "Test bread", description: "A loaf baked the same morning", status: "live" };
const lesson: ServiceOffer = { id: "test-class", name: "Test class", outcome: "The buyer can bake a loaf at home", includes: ["Two hours in the test kitchen"], price_model: "fixed", price: 40, currency: "USD", status: "offered" };
const tested: ValidationPricing = { venture: "test-business", product: "test-bread", model: "one-time", buyer: "The owner of a test cafe", points: [{ name: "Loaf", amount: 5, cost: 3, currency: "USD" }], evidence: [] };
const rival: Competitor = { id: "test-rival", name: "Test rival", kind: "competitor", offering: "Loaves for cafes", price: { text: "6 USD a loaf", read: "2026-05-02" } };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const five = { id: "at-the-tested-price", label: "5 USD a loaf", why: "Buyers were tested at this price, and it leaves 2 USD over the cost", proposed_by: by, evidence: ["test-bread"] };
const six = { id: "level-with-the-rival", label: "6 USD a loaf", why: "It is what the test rival asks for the same thing", proposed_by: by, evidence: ["test-rival"] };
const forty = { id: "as-it-is-now", label: "40 USD a class", why: "It is what the offer asks now, and nothing on record speaks for another price", proposed_by: by, evidence: ["test-class"] };
const decides = { record: "price-list" };
const loaf: DecisionRecord = { id: "price-target-test-bread", question: "What price should Test bread aim for?", decides, status: "open", candidates: [five, six] };
const session: DecisionRecord = { id: "price-target-test-class", question: "What price should Test class aim for?", decides, status: "open", candidates: [forty] };
const dearer = { ...five, label: "7 USD a loaf", why: "Buyers were tested at this price, and it leaves 3 USD over the cost" };

export const specification: Specification = {
  activity: E3_2_3_3,
  says: "For each product or service on sale, Naive opens a decision that asks what price it should aim for, with each price worth considering and the case for it, and a person chooses; a price goes on the price list only later.",
  inputs: [
    input(Product, ["name", "status"], {
      missing: { answer: "go-on", says: "A business may sell only services, so the services are asked about alone." },
      notGoodEnough: { answer: "go-on", when: "the product is only an idea", says: "It needs no price yet, so it is left out until it is being built." },
      changed: { answer: "start-again", says: "An open question is drawn up again under the new name. A target a person has chosen stands." },
      takenBack: { answer: "go-on", says: "A retired product needs no target price. The others are still asked about." },
    }),
    input(ServiceOffer, ["name", "price", "currency", "status"], {
      missing: { answer: "go-on", says: "A business may sell only products, so the products are asked about alone." },
      notGoodEnough: { answer: "go-on", when: "it is quoted for each client and has no price", says: "It has no one price to aim for, so it is left out." },
      changed: { answer: "start-again", says: "The price asked now is one of the choices, so an open question is drawn up again. A target a person has chosen stands, and a new question waits beside it." },
      takenBack: { answer: "go-on", says: "A retired service needs no target price. The others are still asked about." },
    }),
    input(ValidationPricing, ["product", "points"], {
      missing: { answer: "go-on", says: "What rivals ask is still a price to weigh, so the question is asked with that choice alone." },
      notGoodEnough: { answer: "go-on", when: "it has no price point with a cost", says: "A price whose cost is unknown is not offered as a choice, because nobody could tell whether it loses money." },
      changed: { answer: "start-again", says: "A new tested price or cost changes the choices, so an open question is drawn up again. A target a person has chosen stands, and a new question waits beside it." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(Competitor, ["name", "price"], {
      missing: { answer: "go-on", says: "The tested price stands by itself, so the question is asked without a rival's price." },
      notGoodEnough: { answer: "go-on", when: "no price is published, or the day it was read is not known", says: "A price nobody can date is not offered as a choice." },
      changed: { answer: "start-again", says: "A rival's new price replaces the old one among the choices of an open question. A target a person has chosen stands, and a new question waits beside it." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: PricingAnalysis, meanwhile: "It reads the tested prices, their costs and the rivals' prices itself, which is what the analysis is worked out from." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["price-target-"] }), DecisionRecord, {
    question: { by: "code", from: ["product.name", "service-offer.name"], says: "One question for each product or service, with its name in it." },
    decides: { by: "code", from: [], says: "The price list, which is where a chosen price ends up." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["validation-pricing.points[].amount", "validation-pricing.points[].cost", "competitor.price.text", "competitor.price.read", "service-offer.price", "service-offer.currency"], says: "Each price worth considering, with the case for it and the record it rests on. Code works out what is left over the cost and refuses a price found in no record." },
  })],
  closes: ["The target price itself, before it is approved"],
  example: {
    business: [rec(Product, bread), rec(ServiceOffer, lesson), rec(ValidationPricing, tested), rec(Competitor, rival)],
    leaves: [rec(DecisionRecord, loaf), rec(DecisionRecord, session)],
    missing: [
      { input: Product, set: null, leaves: [rec(DecisionRecord, session)] },
      { input: ServiceOffer, set: null, leaves: [rec(DecisionRecord, loaf)] },
      { input: ValidationPricing, set: null, leaves: [rec(DecisionRecord, { ...loaf, candidates: [six] }), rec(DecisionRecord, session)] },
      { input: Competitor, set: null, leaves: [rec(DecisionRecord, { ...loaf, candidates: [five] }), rec(DecisionRecord, session)] },
    ],
    notGoodEnough: [{ input: Competitor, set: { price: { text: "No price is published" } }, leaves: [rec(DecisionRecord, { ...loaf, candidates: [five] }), rec(DecisionRecord, session)] }],
    changed: [{ input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 7, cost: 4, currency: "USD" }] }, leaves: [rec(DecisionRecord, { ...loaf, candidates: [dearer, six] }), rec(DecisionRecord, session)] }],
    takenBack: [{ input: Product, set: { status: "retired" }, leaves: [rec(DecisionRecord, session)] }],
  },
};
