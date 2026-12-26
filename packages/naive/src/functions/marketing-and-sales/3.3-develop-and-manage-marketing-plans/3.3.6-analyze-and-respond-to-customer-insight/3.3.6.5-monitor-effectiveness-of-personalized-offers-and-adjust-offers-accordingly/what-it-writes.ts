// What 3.3.6.5 "Monitor effectiveness of personalized offers and adjust offers accordingly" is to write. It is specified and
// not built: how well an offer does is worked out, and today nobody is asked to keep, change or drop it, or to mend what broke.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { E3_3_6_5 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const list: PriceList = { id: "test-prices", name: "Test prices", status: "approved", currency: "USD", lines: [{ id: "test-soap", name: "Test soap", price: { value: 5, currency: "USD" } }],
  discounts: [{ id: "test-second-bar", condition: "A second bar within a month", percent: 20 }], offer_rules: [{ id: "test-come-back", when: "A first order in the last 30 days", discount: "test-second-bar", priority: 1 }] };
const order: SalesOrder = { id: "test-order-1", issue_date: "2026-04-10", status: "issued", lines: [{ id: "l1", description: "Test soap", quantity: 2 }], adjustments: [{ kind: "discount", reason: "A second bar within a month", amount: { value: 1, currency: "USD" }, price_list: "test-prices", offer_rule: "test-come-back" }] };
const call: Interaction = { id: "test-call-1", happened_at: "2026-04-12T10:00:00Z", kind: "call", about: "The offer on a second bar", outcome: "I came back because of the offer." };
const broken: SupportCase = { id: "test-case-1", opened: "2026-04-14T09:00:00Z", channel: "email", kind: "problem", summary: "The test offer was refused at checkout", status: "open" };
const feedback: ValidationFeedback = { id: "test-feedback-1", tester: "test-tester-1", capability: "test-checkout", checkpoint: "test-first-order", at: "2026-04-15T09:00:00Z", answers: { "what-stopped-you": "The offer did not show on my phone" } };

const used = { claim: "A buyer who had the offer placed a second order with it.", kind: "for" as const, citations: [{ ref: "sales-order/test-order-1", locator: "adjustments" }] };
const said = { claim: "A buyer said the offer brought them back.", kind: "for" as const, citations: [{ ref: "interaction/test-call-1", locator: "outcome" }] };
const refused = { claim: "A buyer was refused the offer at checkout.", kind: "against" as const, citations: [{ ref: "support-case/test-case-1", locator: "summary" }] };
const unseen = { claim: "A tester did not see the offer on a phone.", kind: "against" as const, citations: [{ ref: "validation-feedback/test-feedback-1", locator: "answers" }] };
const review: DecisionRecord = { id: "offer-review-test-prices-test-come-back", question: "Should the offer test-come-back be kept, changed or dropped?", status: "open", options: ["Keep it", "Change it", "Drop it"], reasons: [used, said, refused, unseen] };
const fix: Request = { id: "offer-fix-test-prices-test-come-back", wants: "bug", from: "3.3.6.5", status: "requested", about: "The offer test-come-back is refused at checkout and does not show on a phone.", basis: ["price-list/test-prices", "support-case/test-case-1", "validation-feedback/test-feedback-1"] };

export const specification: Specification = {
  activity: E3_3_6_5,
  says: "Watching an offer puts one question to a person, whether to keep it, change it or drop it, kept as a decision with its reasons, and raises a request when something about the offer is broken or missing; how well the offer does is worked out from the orders and stored nowhere.",
  inputs: [
    input(PriceList, ["id", "status", "offer_rules", "discounts"], {
      missing: { answer: "stop", says: "With no price list there is no offer to watch, and none is owed, so nothing is asked." },
      notGoodEnough: { answer: "stop", when: "the list holds no offer rule", says: "A list without offers fitted to a customer has nothing to watch." },
      changed: { answer: "start-again", says: "A changed offer is judged afresh while the question is open. An answer a person has given stays, and a new question waits beside it." },
      takenBack: { answer: "stop", says: "An offer on a retired list has ended, so there is nothing to keep or drop." },
    }),
    input(SalesOrder, ["id", "status", "issue_date", "adjustments"], {
      missing: { answer: "go-on", says: "An offer nobody has used is the one most in need of a choice, so the question is put and the reason says no order used it." },
      notGoodEnough: { answer: "go-on", when: "an order shows a discount and not the rule that gave it", says: "That order cannot be tied to an offer, so it is left out and the question goes on with the rest." },
      changed: { answer: "start-again", says: "New orders can change the reasons, so they are drawn up again while the question is open." },
      takenBack: { answer: "go-on", says: "A void order is no sale, so it is no reason for the offer and the rest stands." },
    }),
    input(Interaction, ["id", "outcome"], {
      missing: { answer: "go-on", says: "The orders show whether the offer is used. What buyers say about it is left out of the reasons." },
      notGoodEnough: { answer: "go-on", when: "nothing was noted of what the buyer said", says: "That exchange gives no reason either way and is left out." },
      changed: { answer: "start-again", says: "A buyer's words that were put right change the reason that rests on them." },
      takenBack: { answer: "go-on", says: "The reason that rested on it is left out, and the others stand." },
    }),
    input(SupportCase, ["id", "summary", "status"], {
      missing: { answer: "go-on", says: "No case means no buyer has complained, and the question of keeping the offer is still worth asking." },
      notGoodEnough: { answer: "go-on", when: "the case does not say which offer it is about", says: "It cannot be tied to an offer, so it is left out and nothing is asked on the strength of it." },
      changed: { answer: "start-again", says: "What broke can turn out to be something else, so a request nobody has answered is written again. One that is answered stays, and a new one waits beside it." },
      takenBack: { answer: "go-on", says: "A case that was opened by mistake is no reason, so it is left out of both." },
    }),
    input(ValidationFeedback, ["id", "answers", "capability"], {
      missing: { answer: "go-on", says: "Testers are one source among several, so the orders and cases carry the reasons." },
      notGoodEnough: { answer: "go-on", when: "the answers do not speak of the offer", says: "They give no reason either way and are left out." },
      changed: { answer: "start-again", says: "A tester's corrected answer changes the reason and the request that rest on it." },
      takenBack: { answer: "go-on", says: "The reason that rested on it is left out, and the others stand." },
    }),
  ],
  writes: [
    writes(create(DecisionRecord, "id", { ids: ["offer-review"] }), DecisionRecord, {
      question: { by: "code", from: ["price-list.offer_rules[].id"], says: "One question for each offer rule in force, in fixed words that name the rule." },
      status: { by: "code", from: [], says: "It opens as open. Only a person settles it." },
      options: { by: "code", from: [], says: "The same three every time: keep it, change it or drop it. A change is then made to the rule by 3.3.6.4." },
      reasons: { by: "worker", from: ["price-list.offer_rules[].when", "sales-order.adjustments[].offer_rule", "interaction.outcome", "support-case.summary", "validation-feedback.answers"], says: "What speaks for and against, each naming the record it rests on. Counts and shares are pointed to and never typed in." },
    }),
    writes(create(Request, "id", { ids: ["offer-fix"] }), Request, {
      wants: { by: "worker", from: ["support-case.summary", "validation-feedback.answers"], says: "A bug when something that should work does not, and a requirement when what is asked for does not exist yet." },
      from: { by: "code", from: [], says: "This activity's own number." },
      status: { by: "code", from: [], says: "It starts as requested. Only a person answers it." },
      about: { by: "worker", from: ["price-list.offer_rules[].id", "support-case.summary", "validation-feedback.answers"], says: "What is broken or missing in the offer, in plain words. No request is raised when nothing is." },
      basis: { by: "code", from: ["price-list.id", "support-case.id", "validation-feedback.id"], says: "The list, and each case and answer it was raised from." },
    }),
  ],
  closes: ["Whether the offer is kept, changed or dropped, and why"],
  example: {
    business: [rec(PriceList, list), rec(SalesOrder, order), rec(Interaction, call), rec(SupportCase, broken), rec(ValidationFeedback, feedback)],
    leaves: [rec(DecisionRecord, review), rec(Request, fix)],
    missing: [
      { input: PriceList, set: null },
      { input: SalesOrder, set: null, leaves: [rec(DecisionRecord, { ...review, reasons: [{ claim: "No order has used the offer.", kind: "against", citations: [{ ref: "price-list/test-prices", locator: "offer_rules" }] }, said, refused, unseen] }), rec(Request, fix)] },
      { input: Interaction, set: null, leaves: [rec(DecisionRecord, { ...review, reasons: [used, refused, unseen] }), rec(Request, fix)] },
      { input: SupportCase, set: null, leaves: [rec(DecisionRecord, { ...review, reasons: [used, said, unseen] }), rec(Request, { ...fix, about: "The offer test-come-back does not show on a phone.", basis: ["price-list/test-prices", "validation-feedback/test-feedback-1"] })] },
      { input: ValidationFeedback, set: null, leaves: [rec(DecisionRecord, { ...review, reasons: [used, said, refused] }), rec(Request, { ...fix, about: "The offer test-come-back is refused at checkout.", basis: ["price-list/test-prices", "support-case/test-case-1"] })] },
    ],
    notGoodEnough: [{ input: PriceList, set: { offer_rules: undefined } }],
    changed: [{ input: SupportCase, set: { summary: "The test offer was taken off twice at checkout" }, leaves: [
      rec(DecisionRecord, { ...review, reasons: [used, said, { ...refused, claim: "A buyer was given the offer twice at checkout." }, unseen] }),
      rec(Request, { ...fix, about: "The offer test-come-back is taken off twice at checkout and does not show on a phone." }),
    ] }],
    takenBack: [
      { input: PriceList, set: { status: "retired" } },
      { input: SalesOrder, set: { status: "void" }, leaves: [rec(DecisionRecord, { ...review, reasons: [{ claim: "No order has used the offer.", kind: "against", citations: [{ ref: "price-list/test-prices", locator: "offer_rules" }] }, said, refused, unseen] }), rec(Request, fix)] },
    ],
  },
};
