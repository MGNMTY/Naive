// What 3.2.3.2 "Establish guidelines for applying pricing and discounting" writes. A person is asked which rules every
// price must follow.
//
// The pricing strategy is ONE decision, `pricing-strategy`, that three activities draw up in turn. This one makes it, put
// off, with the sets of rules to choose from (`candidates`). 3.2.3.3 adds the price each set aims for (`outcomes`). 3.2.3.4
// adds leaving prices as they are (`options`) and the case for and against (`reasons`), and only then opens it (`status`).
//
// Two things can put it off, and the record tells them apart. Each set of rules says when it was drawn up (`created`), and the
// first reason names the time of the rules it was written for. Deferred with the same time on both: a person put it off, and
// all three leave it until that person takes it up. Any other deferred one is still being drawn up.
import { create } from "../../../../../engine/program/acts.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { PricingAnalysis } from "../../../../shared/owed.ts";
import { E3_2_3_2 } from "../../../handles.ts";
import { TEST_NOW, input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const model: BusinessModel = { venture: "test-business", revenue_streams: [{ name: "Test bread", pricing_model: "one-time" }, { name: "Test classes", pricing_model: "one-time" }] };
const cafes: Segment = { id: "test-cafes", name: "Test cafes", definition: "A cafe that buys bread every day", status: "active", profile: { price_sensitivity: "high" } };
const tested: ValidationPricing = { venture: "test-business", product: "test-bread", model: "one-time", buyer: "The owner of a test cafe", points: [{ name: "Loaf", amount: 5, cost: 3, currency: "USD" }], evidence: [] };
const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const KINDS = " Test bread is priced from its cost, and Test classes from what buyers will pay.";
const cover = { id: "cover-the-cost", label: `Every price covers its full cost and keeps a margin of at least 20 percent.${KINDS} No discount goes over 10 percent.`, why: "A loaf costs 3 USD and was tested at 5, so there is room for a small discount and not for a deep one", proposed_by: by, created: TEST_NOW, evidence: ["validation-pricing"] };
const loose = { id: "win-first-orders", label: `A first order may be sold at cost. Every later price keeps a margin of at least 20 percent.${KINDS} No other discount goes over 10 percent.`, why: "Test cafes weigh price heavily, and a first order at cost lets them try the bread", proposed_by: by, created: TEST_NOW, evidence: ["test-cafes", "validation-pricing"] };
const plain = { ...cover, label: `Every price covers its full cost and keeps a margin of at least 20 percent.${KINDS} No discount is given until costs are known.`, why: "No cost is on record, so nobody can tell which discount would lose money", evidence: ["business-model"] };
const tight = { ...cover, label: `Every price covers its full cost and keeps a margin of at least 20 percent.${KINDS} No discount is given.`, why: "A loaf costs 4 USD and was tested at 5, so any discount would break the margin" };
const tightLoose = { ...loose, label: loose.label.replace("No other discount goes over 10 percent.", "No other discount is given.") };
const strategy: DecisionRecord = { id: "pricing-strategy", question: "Which pricing strategy does the business follow?", decides: { record: "price-list" }, status: "deferred", candidates: [cover, loose] };
const kindless = <C extends { readonly label: string }>(c: C): C => ({ ...c, label: c.label.replace(KINDS, "") });
const noModel: DecisionRecord = { ...strategy, candidates: [cover, loose].map(kindless) };
const oneKind: DecisionRecord = { ...strategy, candidates: [cover, loose].map((c) => ({ ...c, label: c.label.replace(KINDS, " Test bread is priced from its cost.") })) };
const coverOnly: DecisionRecord = { ...strategy, candidates: [cover] };
const noCost: DecisionRecord = { ...strategy, candidates: [plain] };
const dearer: DecisionRecord = { ...strategy, candidates: [tight, tightLoose] };
/** The rules drawn up again a week later: every set says so. */
const AGAIN = "2026-03-09T09:00:00Z";
const again = (d: DecisionRecord) => [rec(DecisionRecord, { ...d, candidates: (d.candidates ?? []).map((c) => ({ ...c, created: AGAIN })) })];
/** What 3.2.3.4 puts first among the reasons when it opens the question: which rules they were written for. */
export const writtenFor = (created: string) => ({ ref: "pricing-strategy", locator: "candidates", note: `Written for the rules drawn up at ${created}` });
const reasons: DecisionRecord["reasons"] = [{ claim: "Test bread sells for 4 USD a loaf today", kind: "context", citations: [writtenFor(TEST_NOW)] }];
const dearLoaf = { points: [{ name: "Loaf", amount: 5, cost: 4, currency: "USD" }] };
/** Offered after an answer, so it has an id of its own beside the set that was chosen. */
const noDiscount = { ...tight, id: "cover-the-cost-no-discount", created: "2026-04-01T09:00:00Z" };
/** The looser set when it comes later: it stands alone, so it says the cost and the tested price itself. */
const looserLater = { ...loose, why: "Test cafes weigh price heavily, and a first order at the 3 USD a loaf costs, which was tested at 5, lets them try the bread", created: "2026-04-01T09:00:00Z" };
const answer = { status: "decided" as const, answer: "cover-the-cost", decided_by: "Test founder", decided_at: "2026-03-10T09:00:00Z" };

export const specification: Specification = {
  activity: E3_2_3_2,
  says: "Naive draws up one decision on the pricing strategy, with one or more sets of rules that every price and every discount would follow; it stays put off until the target prices are added and 3.2.3.4 opens it, and a person then answers it once.",
  inputs: [
    input(BusinessModel, ["revenue_streams"], {
      missing: { answer: "go-on", says: "A rule on cost and on the deepest discount holds however the business charges, so the sets are drafted without a rule for each kind of offering." },
      notGoodEnough: { answer: "go-on", when: "it lists no way the business is paid", says: "The rules are drafted for all prices alike." },
      changed: { answer: "start-again", says: "A new way of being paid can need its own rule, so an unanswered decision is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(Segment, ["name", "profile", "status"], {
      missing: { answer: "go-on", says: "The business can hold to its costs before it has split its buyers into groups. No looser set is offered, because nothing says who would need one." },
      notGoodEnough: { answer: "go-on", when: "it does not say how much price matters to the group", says: "The rules are drafted from costs, as if no group were known." },
      changed: { answer: "start-again", says: "How much price matters to a group decides whether a looser set is worth offering, so an unanswered decision is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "go-on", says: "A group the business no longer pursues is left out." },
    }),
    input(ValidationPricing, ["points"], {
      missing: { answer: "go-on", says: "Rules can be chosen before costs are known. The one set offered holds back every discount until they are, because first orders at cost need a cost." },
      notGoodEnough: { answer: "go-on", when: "a price point has no cost", says: "It is treated as missing, because a limit on discounts rests on the cost." },
      changed: { answer: "start-again", says: "A new cost moves how deep a discount may go, so an unanswered decision is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
  ],
  notYet: [{ input: PricingAnalysis, meanwhile: "It reads the tested prices and their costs itself, which is what the analysis is worked out from." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["pricing-strategy"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "Always pricing-strategy. The business has one, and a later change waits on the same record." },
    question: { by: "code", from: [], says: "Always the same question, asked once for the rules and the target prices together." },
    decides: { by: "code", from: [], says: "The price list, whose prices follow the strategy once it is chosen." },
    status: { by: "code", from: [], says: "Deferred, which means put off, so that nobody is asked before the target prices are in. 3.2.3.4 opens it and owns the status from then on. One change only is made here: a decision that is open when its rules are drawn up again is put off in the same write, because its targets no longer fit. One that a person put off is left alone until they take it up." },
    candidates: { by: "worker", from: ["business-model.revenue_streams[].name", "segment.profile.price_sensitivity", "validation-pricing.points[].amount", "validation-pricing.points[].cost"], says: "Each a full set of rules: what every price must cover, the lowest margin, how each kind of offering is priced, by its name, and the deepest discount, with why, the cost it rests on and the time it was drawn up, which code gives and which is new on every set whenever any is drawn up again. A looser set for first orders is offered only when price matters much to a group and a cost is known. Code refuses a set whose own discount would break its own margin at a tested price." },
  }, {
    fields: ["candidates", "status"], until: "a person has answered it, and not while a person has put it off",
    after: { field: "proposed", says: "The answer stays in force. The rules that would now be offered wait beside it on the same record until a person takes them up or not, named by the id of their set. A set with other rules than the ones there gets an id of its own and is added to the candidates, and the ones there are not touched." },
  })],
  closes: [
    "The principles every price must follow, such as covering its full cost",
    "Which way of setting a price applies to which kind of offering, by cost, demand, life-cycle stage and rival price",
    "The lowest margin and the deepest discount anyone may go to",
  ],
  example: {
    business: [rec(BusinessModel, model), rec(Segment, cafes), rec(ValidationPricing, tested)],
    leaves: [rec(DecisionRecord, strategy)],
    missing: [
      { input: BusinessModel, set: null, leaves: [rec(DecisionRecord, noModel)] },
      { input: Segment, set: null, leaves: [rec(DecisionRecord, coverOnly)] },
      { input: ValidationPricing, set: null, leaves: [rec(DecisionRecord, noCost)] },
    ],
    notGoodEnough: [
      { input: BusinessModel, set: { revenue_streams: [] }, leaves: [rec(DecisionRecord, noModel)] },
      { input: Segment, set: { profile: { price_sensitivity: "unknown" } }, leaves: [rec(DecisionRecord, coverOnly)] },
      { input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 5, currency: "USD" }] }, leaves: [rec(DecisionRecord, noCost)] },
    ],
    changed: [
      { input: BusinessModel, set: { revenue_streams: [{ name: "Test bread", pricing_model: "one-time" }] }, now: AGAIN, leaves: again(oneKind) },
      { input: Segment, set: { profile: { price_sensitivity: "low" } }, now: AGAIN, leaves: again(coverOnly) },
      { input: ValidationPricing, set: dearLoaf, now: AGAIN, leaves: again(dearer) },
    ],
    takenBack: [
      { input: BusinessModel, set: null, leaves: [rec(DecisionRecord, noModel)] },
      { input: Segment, set: { status: "retired" }, leaves: [rec(DecisionRecord, coverOnly)] },
      { input: ValidationPricing, set: null, leaves: [rec(DecisionRecord, noCost)] },
    ],
    answered: [{
      record: DecisionRecord, set: answer,
      then: {
        input: ValidationPricing, set: dearLoaf, now: "2026-04-01T09:00:00Z",
        leaves: [rec(DecisionRecord, { ...strategy, ...answer, candidates: [cover, loose, noDiscount], proposed: { answer: noDiscount.id, drafted_by: by } })],
      },
    }, {
      // Chosen when nobody was known to weigh price much. Now a group does, so a looser set waits beside the answer.
      record: DecisionRecord, set: { ...answer, candidates: [cover] },
      then: { input: Segment, set: { definition: "A cafe that buys bread every day and asks for its price first" }, now: "2026-04-01T09:00:00Z", leaves: [rec(DecisionRecord, { ...strategy, ...answer, candidates: [cover, looserLater], proposed: { answer: loose.id, drafted_by: by } })] },
    }, {
      // Opened by 3.2.3.4 and not answered: new rules put it off again.
      record: DecisionRecord, set: { status: "open", reasons },
      then: { input: ValidationPricing, set: dearLoaf, now: AGAIN, leaves: again({ ...dearer, reasons }) },
    }, {
      // Put off by a person after it was opened: nothing on it changes.
      record: DecisionRecord, set: { status: "deferred", reasons },
      then: { input: ValidationPricing, set: dearLoaf, now: AGAIN, leaves: [] },
    }],
  },
};
