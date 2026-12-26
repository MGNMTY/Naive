// What 3.3.7.4 "Refine packaging" is to write. It is specified and not built: the view makes a refinement a new decision, and no
// activity opens one, so what customers say about a package never comes back to the person who chose it.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { E3_3_7_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const by = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const decides = { record: "product", path: "products/test-soap.json" };
const inUse: DecisionRecord = {
  id: "packaging-strategy-test-soap", question: "How should Test soap be packaged, and for whom?", status: "decided", decides,
  candidates: [{ id: "gift-box", label: "Three bars in a plain printed box", proposed_by: by }], answer: "gift-box", decided_by: "Test Founder", decided_at: "2026-05-04T09:00:00Z",
};
const crushed: SupportCase = { id: "test-case-2", opened: "2026-06-01T09:00:00Z", channel: "email", kind: "complaint", summary: "The test gift box arrived crushed", root_cause: "The board is too thin for the post", status: "open" };
const keep = { id: "keep", label: "Keep three bars in a plain printed box", why: "It is what buyers chose, and changing it costs money.", proposed_by: by };
const thicker = { id: "thicker-board", label: "The same box in thicker board", why: "The board is too thin for the post.", evidence: ["support-case/test-case-2"], proposed_by: by };
const reason = { claim: "A box arrived crushed because the board is too thin for the post.", kind: "for" as const, citations: [{ ref: "support-case/test-case-2", locator: "root_cause" }] };
const refine: DecisionRecord = {
  id: "packaging-change-test-soap", question: "Should the package of test-soap be changed, now that customers have used it?", class: "public-commitment", status: "open", decides,
  candidates: [keep, thicker], reasons: [reason], outcomes: [{ id: "arrives-whole", projected: "The box arrives whole", measure: "No new case says a box arrived crushed" }],
};

export const specification: Specification = {
  activity: E3_3_7_4,
  says: "When customers report trouble with a package, a new question is put to a person, whether to change it, kept as its own decision with the cases behind it and what should be better afterwards; the first packaging decision stays as it was.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "candidates", "decides"], {
      missing: { answer: "wait", days: 14, says: "A change needs a package that was chosen first, so it waits for that decision and asks after 14 days." },
      notGoodEnough: { answer: "wait", days: 14, when: "the packaging decision is still open", says: "What customers say can still go into the first choice, so it waits for the answer and does not put a second question beside it." },
      changed: { answer: "start-again", says: "If the package in use is now another one, the open question is written again from it. A change a person has already decided stays as it is." },
      takenBack: { answer: "stop", says: "With the packaging decision withdrawn there is no package in use to refine." },
    }),
    input(SupportCase, ["id", "kind", "summary", "root_cause", "status"], {
      missing: { answer: "stop", says: "Nobody has reported trouble with the package, so there is no reason to ask for a change." },
      notGoodEnough: { answer: "go-on", when: "the case does not say why it happened", says: "What the customer met is reason enough to ask. The change offered rests on the summary, and its reason says the cause is not known." },
      changed: { answer: "start-again", says: "A cause that was found or put right can call for another change, so the open question is written again. One a person has answered stays, and a new question waits beside it." },
      takenBack: { answer: "stop", says: "A case that turns out to be about something else gives no reason to change the package." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["packaging-change"] }), DecisionRecord, {
    question: { by: "code", from: ["decision-record.decides.path"], says: "One open question for each product, in fixed words that name it." },
    class: { by: "code", from: [], says: "Always public-commitment, the class the view holds this work to." },
    status: { by: "code", from: [], says: "It opens as open. Only a person settles it." },
    decides: { by: "code", from: ["decision-record.decides"], says: "The same product as the decision it follows." },
    candidates: { by: "worker", from: ["decision-record.answer", "decision-record.candidates[].label", "support-case.root_cause", "support-case.summary"], says: "The package as it is, always first, and each change that would answer the cases." },
    reasons: { by: "worker", from: ["support-case.id", "support-case.summary", "support-case.root_cause"], says: "Why a change is worth making now, each naming the cases it comes from. Code refuses a case that does not exist." },
    outcomes: { by: "worker", from: ["support-case.summary"], says: "What should be better afterwards and how it is checked. What happened is recorded later, once the change has been in use." },
  })],
  closes: [
    "The feedback behind it, with the cases it comes from",
    "The package as it is and as it would become",
    "Why it is worth doing now",
  ],
  example: {
    business: [rec(DecisionRecord, inUse), rec(SupportCase, crushed)],
    leaves: [rec(DecisionRecord, refine)],
    missing: [{ input: DecisionRecord, set: null }, { input: SupportCase, set: null }],
    notGoodEnough: [
      { input: DecisionRecord, set: { status: "open", answer: undefined, decided_by: undefined, decided_at: undefined } },
      { input: SupportCase, set: { root_cause: undefined }, leaves: [rec(DecisionRecord, {
        ...refine, candidates: [keep, { ...thicker, why: "The box does not survive the post as it is." }],
        reasons: [{ claim: "A box arrived crushed, and the cause is not known yet.", kind: "for", citations: [{ ref: "support-case/test-case-2", locator: "summary" }] }],
      })] },
    ],
    changed: [{ input: SupportCase, set: { root_cause: "The box has room for the bars to move" }, leaves: [rec(DecisionRecord, {
      ...refine, candidates: [keep, { ...thicker, id: "tighter-box", label: "The same box, cut to fit the bars", why: "The box has room for the bars to move." }],
      reasons: [{ ...reason, claim: "A box arrived crushed because it has room for the bars to move." }],
    })] }],
    takenBack: [{ input: DecisionRecord, set: { status: "withdrawn" } }],
  },
};
