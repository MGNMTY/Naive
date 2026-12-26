// What 3.2.2.4 "Assess brand performance management" is to write. It is specified and not built: the element still works
// the figures out and writes nothing, so nobody is asked what to change when the brand is not seen as it was meant to be.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";
import { E3_2_2_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const look: MarketingDesignSystem = { venture: "test-business", ethos: { statement: "A test shop for the whole street", traits: ["warm", "plain"], from: ["mission"] }, choices: [{ area: "voice", choice: "Short and formal sentences", why: "They are quick to read", from: ["mission"] }] };
const mention: Interaction = { id: "test-mention-1", happened_at: "2026-02-20T10:00:00Z", kind: "mention", direction: "inbound", about: "The test shop's page", outcome: "Good bread, but the page reads like a bank", sentiment: [{ aspect: "tone", polarity: "negative" }] };
const call: Interaction = { id: "test-call-1", happened_at: "2026-02-24T10:00:00Z", kind: "call", direction: "outbound", about: "A standing order", outcome: "The loaves are too dear for us", sentiment: [{ aspect: "price", polarity: "negative" }] };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const softer = { id: "change-the-voice", label: "Write in a warmer voice", why: "The voice chosen is short and formal sentences, and the mention is about how the page reads", proposed_by: by, evidence: ["marketing-design-system", "test-mention-1"] };
const same = { id: "leave-as-it-is", label: "Leave the brand as it is", why: "This is one mention, and it may not speak for most buyers", proposed_by: by, evidence: ["test-mention-1"] };
const meant = (as: string, locator = "ethos.traits") => ({ claim: `The brand is meant to be ${as}`, kind: "context" as const, citations: [{ ref: "marketing-design-system", locator }] });
const HEARD = "Good bread, but the page reads like a bank", FORM = "Good bread, but the page reads like a tax form";
const said = (words = HEARD) => ({ claim: `A mention says: "${words}"`, kind: "for" as const, citations: [{ ref: "test-mention-1", locator: "outcome" }] });
const asks = (as: string, words = HEARD): string => `The brand is meant to be ${as}, and a mention says: "${words}". What should change?`;
const change: DecisionRecord = { id: "brand-change-test-mention-1", question: asks("warm and plain"), status: "open", candidates: [softer, same], reasons: [meant("warm and plain"), said()] };
const byStatement: DecisionRecord = { ...change, question: asks("a test shop for the whole street"), reasons: [meant("a test shop for the whole street", "ethos.statement"), said()] };
const playful = { ...softer, id: "lighter-voice", label: "Write in a lighter voice, with some play in it" };
const lighter: DecisionRecord = { ...change, question: asks("playful"), candidates: [playful, same], reasons: [meant("playful"), said()] };
const corrected: DecisionRecord = { ...change, question: asks("warm and plain", FORM), reasons: [meant("warm and plain"), said(FORM)] };
const toPlayful = { ethos: { statement: "A test shop where buying bread is fun", traits: ["playful"], from: ["mission"] } };
const answer = { status: "decided" as const, answer: "change-the-voice", decided_by: "Test founder", decided_at: "2026-03-10T09:00:00Z" };

export const specification: Specification = {
  activity: E3_2_2_4,
  says: "When a mention of the business in public does not fit what its brand is meant to be, Naive opens a decision that asks what to change, with leaving it alone among the choices, and a person answers it; the figures are worked out from the records each time and stored nowhere.",
  inputs: [
    input(MarketingDesignSystem, ["ethos", "choices"], {
      missing: { answer: "wait", days: 30, says: "Nobody can say the brand falls short of an aim that is not written down, so no question is opened. It waits for 3.2.2.2 to state the aim and says so after 30 days." },
      notGoodEnough: { answer: "go-on", when: "it names no traits the brand should have", says: "The statement of what the business stands for is there in every one, so the mention is compared with that." },
      changed: { answer: "start-again", says: "What the brand is held to has moved, so an open question is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "wait", days: 30, says: "It is treated as missing: with no aim in force there is nothing to compare with." },
    }),
    input(Interaction, ["id", "kind", "about", "outcome", "sentiment", "happened_at"], {
      missing: { answer: "wait", days: 90, says: "With nothing said about the brand there is nothing to judge, so it waits for the first mention and says so after 90 days." },
      notGoodEnough: { answer: "wait", days: 90, when: "it is not a mention, such as a sales call, or it does not hold what was said", says: "What a buyer says on a call is about that sale. Each such exchange is left out, and when no mention is left it waits for one." },
      changed: { answer: "start-again", says: "An open question is drawn up again from the corrected words. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "stop", says: "A mention that was recorded by mistake is no ground for changing the brand." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["brand-change-"] }), DecisionRecord, {
    id: { by: "code", from: ["interaction.id"], says: "brand-change and the id of the first mention it rests on. Mentions that come in while it is open join it. The first one that does not fit after it was answered starts the next question." },
    question: { by: "worker", from: ["marketing-design-system.ethos.traits", "interaction.outcome"], says: "What the brand is meant to be, what was said in its own words, and the question what to change. A question is opened only when the two differ." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["marketing-design-system.choices[].choice", "interaction.outcome"], says: "Each change that could close the gap, and leaving the brand as it is, each with why and the record it rests on." },
    reasons: { by: "worker", from: ["marketing-design-system.ethos.traits", "interaction.outcome"], says: "What was meant and what was said, each naming the record it is read from." },
  }, {
    fields: ["question", "candidates", "reasons"], until: "a person has answered it",
    after: { field: "proposed", says: "The answer stays in force, and the change that would now be proposed waits beside it on the same record until a person takes it up or not, named by the id of its option. When that option is new it is added to the candidates, and the ones there are not touched." },
  })],
  closes: ["What to change in the brand's position or spending, and why"],
  example: {
    business: [rec(MarketingDesignSystem, look), rec(Interaction, mention), rec(Interaction, call)],
    leaves: [rec(DecisionRecord, change)],
    missing: [
      { input: MarketingDesignSystem, set: null },
      { input: Interaction, set: null },
    ],
    notGoodEnough: [
      { input: MarketingDesignSystem, set: { ethos: { statement: "A test shop for the whole street", from: ["mission"] } }, leaves: [rec(DecisionRecord, byStatement)] },
      { input: Interaction, set: { kind: "call" } },
      { input: Interaction, set: { outcome: undefined, sentiment: undefined } },
    ],
    changed: [
      { input: MarketingDesignSystem, set: toPlayful, leaves: [rec(DecisionRecord, lighter)] },
      { input: Interaction, set: { outcome: FORM }, leaves: [rec(DecisionRecord, corrected)] },
    ],
    takenBack: [
      { input: MarketingDesignSystem, set: null },
      { input: Interaction, set: null },
    ],
    answered: [{
      record: DecisionRecord, set: answer,
      then: { input: MarketingDesignSystem, set: toPlayful, now: "2026-04-01T09:00:00Z", leaves: [rec(DecisionRecord, { ...change, ...answer, candidates: [softer, same, playful], proposed: { answer: playful.id, drafted_by: by } })] },
    }],
  },
};
