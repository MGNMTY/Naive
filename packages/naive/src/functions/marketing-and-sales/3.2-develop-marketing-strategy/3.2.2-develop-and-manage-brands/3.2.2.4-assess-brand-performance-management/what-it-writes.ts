// What 3.2.2.4 "Assess brand performance management" is to write. It is specified and not built: the element still works
// the figures out and writes nothing, so nobody is asked what to change when the brand is not seen as it was meant to be.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";
import { E3_2_2_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const look: MarketingDesignSystem = { venture: "test-business", ethos: { statement: "A test shop that feels warm and plain", traits: ["warm", "plain"], from: ["mission"] }, choices: [{ area: "voice", choice: "Short and formal sentences", why: "They read as exact", from: ["mission"] }] };
const mention: Interaction = { id: "test-mention-1", happened_at: "2026-05-04T10:00:00Z", kind: "mention", direction: "inbound", about: "The test shop's page", outcome: "Good bread, but the page reads like a bank", sentiment: [{ aspect: "tone", polarity: "negative" }] };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const softer = { id: "soften-the-voice", label: "Write in a warmer voice", why: "The voice is what people name when they say the shop feels cold", proposed_by: by, evidence: ["test-mention-1"] };
const same = { id: "leave-as-it-is", label: "Leave the brand as it is", why: "One mention may not speak for most buyers", proposed_by: by, evidence: ["test-mention-1"] };
const meant = { claim: "The brand is meant to feel warm and plain", kind: "context" as const, citations: [{ ref: "marketing-design-system", locator: "ethos.traits" }] };
const said = { claim: "A buyer said the page reads like a bank", kind: "for" as const, citations: [{ ref: "test-mention-1", locator: "outcome" }] };
const change: DecisionRecord = { id: "brand-change-test-voice", question: "The test shop is meant to feel warm and is called cold. What should change?", status: "open", candidates: [softer, same], reasons: [meant, said] };
const withoutAim: DecisionRecord = { ...change, question: "Buyers call the test shop cold. What should change?", reasons: [said] };
const exact: DecisionRecord = { ...change, question: "The test shop is meant to feel exact and is called cold. What should change?", reasons: [{ ...meant, claim: "The brand is meant to feel exact" }, said] };

export const specification: Specification = {
  activity: E3_2_2_4,
  says: "When people do not see the brand as it was meant to be seen, Naive opens a decision that asks what to change, with the choices and the reasons, and a person answers it; the figures are worked out from the records each time and stored nowhere.",
  inputs: [
    input(MarketingDesignSystem, ["ethos"], {
      missing: { answer: "go-on", says: "What people say of the brand is still true, so the question is asked without the line on what was meant." },
      notGoodEnough: { answer: "go-on", when: "it names no traits the brand should have", says: "The statement of what the business stands for is compared with in their place." },
      changed: { answer: "start-again", says: "What the brand is held to has moved, so an open question is drawn up again. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "go-on", says: "It is treated as missing: people have still said what they said." },
    }),
    input(Interaction, ["about", "outcome", "sentiment", "happened_at"], {
      missing: { answer: "wait", days: 90, says: "With nothing said about the brand there is nothing to judge, so it waits for the first mention and says so after 90 days." },
      notGoodEnough: { answer: "wait", days: 30, when: "the exchange does not hold what the other side said", says: "How the brand is seen cannot be read from an exchange with no words in it, so it waits for one that has them." },
      changed: { answer: "start-again", says: "An open question is drawn up again from the corrected words. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "stop", says: "A mention that was recorded by mistake is no ground for changing the brand." },
    }),
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["brand-change"] }), DecisionRecord, {
    question: { by: "worker", from: ["marketing-design-system.ethos.traits", "interaction.outcome"], says: "What was meant, what people say, and the question what to change. Opened only when the two differ." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["interaction.outcome", "interaction.sentiment[].aspect"], says: "Each change that could close the gap in the brand's position or its spending, and leaving it as it is, each with why." },
    reasons: { by: "worker", from: ["marketing-design-system.ethos.statement", "marketing-design-system.ethos.traits", "interaction.outcome"], says: "What was meant and what was said, each naming the record it is read from." },
  })],
  closes: ["What to change in the brand's position or spending, and why"],
  example: {
    business: [rec(MarketingDesignSystem, look), rec(Interaction, mention)],
    leaves: [rec(DecisionRecord, change)],
    missing: [
      { input: MarketingDesignSystem, set: null, leaves: [rec(DecisionRecord, withoutAim)] },
      { input: Interaction, set: null },
    ],
    notGoodEnough: [{ input: Interaction, set: { outcome: undefined, sentiment: undefined } }],
    changed: [{ input: MarketingDesignSystem, set: { ethos: { statement: "A test shop that is exact", traits: ["exact"], from: ["mission"] } }, leaves: [rec(DecisionRecord, exact)] }],
    takenBack: [{ input: MarketingDesignSystem, set: null, leaves: [rec(DecisionRecord, withoutAim)] }],
  },
};
