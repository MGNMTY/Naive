// What 3.3.7.2 "Test packaging options" is to write. It is specified and not built: the view puts the packaging tests on the same
// decision 3.3.7.1 drafts, as evidence. So it fills the reasons of that decision and then opens it to a person.
import { modify } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { E3_3_7_2 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const box = { id: "gift-box", label: "Three bars in a plain printed box for Test gift buyers", proposed_by: by }, single = { id: "single-bar", label: "One bar in a paper band", proposed_by: by };
const sleeve = { id: "card-sleeve", label: "One bar in a card sleeve", proposed_by: by };
const drafted: DecisionRecord = {
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", class: "public-commitment", status: "deferred", decides: { record: "product", path: "products/test-soap.json" },
  candidates: [box, single],
};
const product: Product = { id: "test-soap", name: "Test soap", description: "A bar of test soap", status: "live" };
const givers: Segment = { id: "test-gift-buyers", name: "Test gift buyers", definition: "People who buy test soap for someone else", status: "active" };
const at = "2026-05-02T16:00:00Z";
const results = (verdict: "pass" | "fail", note: string): PreRegistration["results"] => [
  { measure: "chose-gift-box", observed: verdict === "pass" ? 7 : 3, verdict, at, note },
  { measure: "chose-single-bar", observed: 2, verdict: "fail", at, note: "The paper band looked unfinished" },
];
const trial: PreRegistration = {
  id: "test-packaging-trial", status: "registered", thesis: { statement: "Test gift buyers pick the gift box over the single bar", falsified_if: "Fewer than six of ten pick the gift box" }, decision: "packaging-strategy-test-soap",
  assumptions: [{ id: "a1", statement: "A sample shown on a table is judged as a package in a shop would be", criticality: "high", uncertainty: "medium" }],
  method: { who: "People who buy test soap for someone else", how_many: 10, recruitment: "Asked at the test market", asked_or_observed: "Shown both packages at their prices and asked to pick one to buy" },
  measures: [
    { id: "chose-gift-box", statement: "How many of ten pick the gift box", threshold: { value: 6, operator: ">=" }, judged_by: "2026-05-02" },
    { id: "chose-single-bar", statement: "How many of ten pick the single bar", threshold: { value: 6, operator: ">=" }, judged_by: "2026-05-02" },
  ],
  exclusions: [{ statement: "A pick by a friend of the test business" }], registered_at: "2026-04-20T09:00:00Z", registered_by: "Test Founder",
  on_pass: { action: "persevere", what: "Put the gift box forward" }, on_fail: { action: "pivot", what: "Draw up other options" },
  results: results("pass", "It was ready to give"),
};
const cite = (measure: string) => [{ ref: "pre-registration/test-packaging-trial", locator: `results/${measure}` }];
const boxWon = { claim: "The gift box reached the result it had to: buyers said it was ready to give.", kind: "for" as const, citations: cite("chose-gift-box") };
const barLost = { claim: "The single bar did not reach its result: buyers said the paper band looked unfinished.", kind: "against" as const, citations: cite("chose-single-bar") };
const whoTried = { claim: "The people who took part are the ones the package is for.", kind: "context" as const, citations: [{ ref: "segment/test-gift-buyers", locator: "definition" }] };
const tested: DecisionRecord = { ...drafted, status: "open", reasons: [boxWon, barLost, whoTried] };
const answered = { status: "decided" as const, answer: "gift-box" };
const withoutGroup = [rec(DecisionRecord, { ...tested, reasons: [boxWon, barLost] })];

export const specification: Specification = {
  activity: E3_3_7_2,
  says: "Testing the packaging options adds what the test showed for and against each option to the packaging decision, and then puts that decision to a person; the test's plan and results stay on the test's own record.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "reasons", "candidates", "decides"], {
      missing: { answer: "stop", says: "A business with nothing to package has no such decision. It starts by itself when 3.3.7.1 has drafted one." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the decision holds fewer than two options", says: "A choice of one shows nothing, so 3.3.7.1 is asked for another option." },
      changed: { answer: "start-again", says: "When an option is added before a person has answered, a reason says whether it was tested. Once a person has answered, the decision is not written to again. One that is deferred and already has its reasons was put off by a person, so it is left as it is until they take it up." },
      takenBack: { answer: "stop", says: "Nobody needs a test for a question that was withdrawn." },
    }),
    input(PreRegistration, ["id", "status", "decision", "method", "measures", "results"], {
      missing: { answer: "ask-its-maker", days: 14, says: "What a test must show has to be fixed before anyone is asked, so whoever plans tests is asked to plan this one." },
      notGoodEnough: { answer: "wait", days: 30, when: "the test is planned and has no results yet", says: "A reason without a result would be a guess, so it waits for the results and asks after 30 days." },
      changed: { answer: "start-again", says: "A result that was put right changes the reason that rests on it, as long as no person has answered the decision." },
      takenBack: { answer: "stop", says: "A withdrawn test shows nothing, so it adds no reason and does not open the question." },
    }),
    input(Product, ["id", "status"], {
      missing: { answer: "go-on", says: "The decision and the test both name what was tried, so the reasons hold without the product's own record." },
      notGoodEnough: { answer: "go-on", when: "the product is still being built", says: "People can judge a package with a sample inside." },
      changed: { answer: "go-on", says: "The reasons say what people did with the options they were shown, and that stays true when the product goes back to be worked on." },
      takenBack: { answer: "stop", says: "A retired product needs no package, so nothing more is added." },
    }),
    input(Segment, ["id", "definition", "status"], {
      missing: { answer: "go-on", says: "The results stand. The reason that says whether the right people were asked is left out." },
      notGoodEnough: { answer: "go-on", when: "the definition is too loose to place a person in it", says: "The results stand, without a claim that the right people were asked." },
      changed: { answer: "start-again", says: "If the group is now someone else, the reason about who took part is written again until a person has answered." },
      takenBack: { answer: "go-on", says: "What people chose is still true. The reason about who took part is left out." },
    }),
  ],
  writes: [writes(modify(DecisionRecord, ["reasons", "status"], { ids: ["packaging-strategy"] }), DecisionRecord, {
    reasons: {
      by: "worker",
      from: ["decision-record.candidates[].id", "decision-record.candidates[].label", "pre-registration.results[].measure", "pre-registration.results[].verdict", "pre-registration.results[].note", "pre-registration.method.who", "segment.definition"],
      says: "What drew people to each option and what put them off, and whether the right people were asked, each naming the result it rests on. They are written in the same step that opens the question, so a deferred decision with reasons can only be one a person put off. Code refuses a reason that says an option passed when its result says it failed.",
    },
    status: { by: "code", from: ["decision-record.status", "decision-record.reasons"], says: "From deferred with no reasons, as 3.3.7.1 leaves it, to open together with the reasons, which is when a person is first asked. A question put off after that has its reasons and stays deferred. It moves nothing else: only a person settles the decision." },
  })],
  closes: ["What drew people in and what put them off"],
  example: {
    now: "2026-05-04T09:00:00Z",
    business: [rec(DecisionRecord, drafted), rec(PreRegistration, trial), rec(Product, product), rec(Segment, givers)],
    leaves: [rec(DecisionRecord, tested)],
    missing: [
      { input: DecisionRecord, set: null },
      { input: PreRegistration, set: null },
      { input: Product, set: null, leaves: [rec(DecisionRecord, tested)] },
      { input: Segment, set: null, leaves: withoutGroup },
    ],
    notGoodEnough: [
      { input: DecisionRecord, set: { candidates: [box] } },
      { input: PreRegistration, set: { results: undefined } },
      { input: Product, set: { status: "building" }, leaves: [rec(DecisionRecord, tested)] },
      { input: Segment, set: { definition: "Anyone" }, leaves: withoutGroup },
    ],
    changed: [
      { input: DecisionRecord, set: { status: "open", candidates: [box, single, sleeve] }, leaves: [rec(DecisionRecord, { ...tested, candidates: [box, single, sleeve], reasons: [boxWon, barLost, { claim: "No test of one bar in a card sleeve is on record.", kind: "context", citations: [{ ref: "pre-registration/test-packaging-trial", locator: "measures" }] }, whoTried] })] },
      // Put off by a person, and then answered by one: in both the reasons and the status stay.
      { input: DecisionRecord, set: { status: "deferred", candidates: [box, single, sleeve] }, leaves: [rec(DecisionRecord, { ...tested, status: "deferred", candidates: [box, single, sleeve] })] },
      { input: DecisionRecord, set: { ...answered, candidates: [box, single, sleeve] }, leaves: [rec(DecisionRecord, { ...tested, ...answered, candidates: [box, single, sleeve] })] },
      { input: PreRegistration, set: { results: results("fail", "It cost too much for a small gift") }, leaves: [
        rec(DecisionRecord, { ...tested, reasons: [{ ...boxWon, kind: "against", claim: "The gift box did not reach its result: buyers said it cost too much for a small gift." }, barLost, whoTried] }),
      ] },
      { input: Product, set: { status: "building" }, leaves: [rec(DecisionRecord, tested)] },
      { input: Segment, set: { definition: "People who buy test soap for themselves" }, leaves: [rec(DecisionRecord, { ...tested, reasons: [boxWon, barLost, { ...whoTried, claim: "The people who took part buy for someone else, and the package is for people who buy for themselves.", kind: "against" }] })] },
    ],
    takenBack: [
      { input: DecisionRecord, set: { status: "withdrawn" } },
      { input: PreRegistration, set: { status: "withdrawn" } },
      { input: Product, set: { status: "retired" } },
      { input: Segment, set: { status: "retired" }, leaves: withoutGroup },
    ],
  },
};
