// What 3.3.7.4 "Refine packaging" is to write. It is specified and not built: the view makes a refinement a new decision, and no
// activity opens one, so what customers say about a package never comes back to the person who chose it.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { E3_3_7_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const decides = { record: "product", path: "products/test-soap.json" };
const single = { id: "single-bar", label: "One bar in a paper band", proposed_by: by };
const inUse: DecisionRecord = {
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", class: "public-commitment", status: "decided", decides,
  candidates: [{ id: "gift-box", label: "Three bars in a plain printed box for Test gift buyers", proposed_by: by }, single], answer: "gift-box", decided_by: "Test Founder", decided_at: "2026-05-04T09:00:00Z",
};
const crushed: SupportCase = { id: "test-case-2", opened: "2026-06-01T09:00:00Z", channel: "email", kind: "complaint", summary: "The test gift box arrived crushed", root_cause: "The board is too thin for the post", status: "open" };
const keep = { id: "keep", label: "Keep three bars in a plain printed box for Test gift buyers", why: "It is the package that was chosen.", proposed_by: by };
const thicker = { id: "thicker-board", label: "The same box in thicker board", why: "The board is too thin for the post.", evidence: ["support-case/test-case-2"], proposed_by: by };
const reason = { claim: "A box arrived crushed because the board is too thin for the post.", kind: "for" as const, citations: [{ ref: "support-case/test-case-2", locator: "root_cause" }] };
const refine: DecisionRecord = {
  id: "packaging-change-test-soap-2026-06-02", question: "Should the package of test-soap be changed, now that customers have used it?", class: "public-commitment", status: "open", decides,
  candidates: [keep, thicker], reasons: [reason], outcomes: [{ id: "arrives-whole", projected: "The box arrives whole", measure: "No new case says a box arrived crushed" }],
};
const tighter = { ...thicker, id: "tighter-box", label: "The same box, cut to fit the bars", why: "The box has room for the bars to move." };
const roomy = "The box has room for the bars to move";
const decided = { status: "decided" as const, answer: "thicker-board", decided_by: "Test Founder", decided_at: "2026-06-03T09:00:00Z" };

export const specification: Specification = {
  activity: E3_3_7_4,
  says: "When customers report trouble with a package, a new question is put to a person, whether to change it, kept as its own decision with the cases behind it and what should be better afterwards; the first packaging decision stays as it was.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "candidates", "decides"], {
      missing: { answer: "stop", says: "With no package chosen there is none to change, and a business that sells only its work never has one." },
      notGoodEnough: { answer: "wait", days: 14, when: "no person has answered the packaging decision yet", says: "What customers say can still go into the first choice, so it waits for the answer and does not put a second question beside it." },
      changed: { answer: "start-again", says: "If the package in use is now another one, the open question is written again from it. A change a person has already decided stays as it is." },
      takenBack: { answer: "stop", says: "With the packaging decision withdrawn there is no package in use to refine." },
    }),
    input(SupportCase, ["id", "kind", "summary", "root_cause"], {
      missing: { answer: "stop", says: "No trouble with the package is on record, so there is no reason to ask for a change." },
      notGoodEnough: { answer: "go-on", when: "the case does not say why it happened", says: "What the customer met is reason enough to ask. No change is put forward that would rest on a guess, so the other option is to find the cause first. Whoever handles the case in Customer Service finds it and writes it on the case." },
      changed: { answer: "start-again", says: "A cause that was found or put right can call for another change, so the open question is written again. One a person has answered stays, and a change that answers the cause waits beside it, also when the answer was to find the cause first." },
      takenBack: { answer: "stop", says: "A case that turns out to be about something else gives no reason to change the package." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["packaging-change"] }), DecisionRecord, {
    id: { by: "code", from: ["decision-record.decides.path"], says: "The product and the day it is asked, so trouble met after an answer gets a question of its own. While one about the product is open no second one is opened." },
    question: { by: "code", from: ["decision-record.decides.path"], says: "Fixed words that name the product." },
    class: { by: "code", from: [], says: "Always public-commitment, the class the view holds this work to." },
    status: { by: "code", from: [], says: "It opens as open. Only a person settles it." },
    decides: { by: "code", from: ["decision-record.decides"], says: "The same product as the decision it follows." },
    candidates: { by: "worker", from: ["decision-record.candidates[].label", "support-case.root_cause", "support-case.summary"], says: "The package as it is, always first, and each change that would answer the cases. When no cause is on record, the other option is to find it, and it says that whoever handles the case does so. The ids keep and find-cause are fixed, so 3.3.7.3 knows that neither asks for a new package." },
    reasons: { by: "worker", from: ["support-case.id", "support-case.summary", "support-case.root_cause"], says: "Why a change is worth making now, each naming the cases it comes from. Code refuses a case that does not exist." },
    outcomes: { by: "worker", from: ["support-case.summary"], says: "What should be better afterwards and how it is checked. What happened is recorded later, once the change has been in use." },
  }, { fields: ["candidates", "reasons", "outcomes"], until: "a person has answered the question", after: { field: "proposed", says: "The answer stands. When a case it rests on is put right, the change that would answer it now waits for a person to approve, named by the id of its option. When that option is new it is added to the candidates, and the ones there are not touched." } })],
  closes: [
    "The feedback behind it, with the cases it comes from",
    "The package as it is and as it would become",
    "Why it is worth doing now",
  ],
  example: {
    now: "2026-06-02T09:00:00Z",
    business: [rec(DecisionRecord, inUse), rec(SupportCase, crushed)],
    leaves: [rec(DecisionRecord, refine)],
    missing: [{ input: DecisionRecord, set: null }, { input: SupportCase, set: null }],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "open", answer: undefined } },
      { input: SupportCase, set: { root_cause: undefined }, leaves: [rec(DecisionRecord, {
        ...refine, candidates: [keep, { id: "find-cause", label: "Find out why the box was crushed before changing it", why: "No cause is on record. Whoever handles test-case-2 in Customer Service looks for it and writes it on the case.", evidence: ["support-case/test-case-2"], proposed_by: by }],
        reasons: [{ claim: "A box arrived crushed, and no cause is on record.", kind: "for", citations: [{ ref: "support-case/test-case-2", locator: "summary" }] }],
      })] },
    ],
    changed: [
      { input: DecisionRecord, set: { candidates: [{ id: "gift-box", label: "Three bars in a plain printed box with a ribbon", proposed_by: by }, single] }, leaves: [rec(DecisionRecord, { ...refine, candidates: [{ ...keep, label: "Keep three bars in a plain printed box with a ribbon" }, thicker] })] },
      { input: SupportCase, set: { root_cause: roomy }, leaves: [rec(DecisionRecord, {
        ...refine, candidates: [keep, tighter],
        reasons: [{ ...reason, claim: "A box arrived crushed because it has room for the bars to move." }],
      })] },
    ],
    takenBack: [{ input: DecisionRecord, set: { status: "withdrawn" } }, { input: SupportCase, set: { kind: "question", summary: "Where can I buy another test gift box?" } }],
    answered: [{ record: DecisionRecord, set: decided, then: { input: SupportCase, set: { root_cause: roomy }, now: "2026-06-08T09:00:00Z", leaves: [
      rec(DecisionRecord, { ...refine, ...decided, candidates: [keep, thicker, tighter], proposed: { answer: "tighter-box", drafted_by: by } }),
    ] } }],
  },
};
