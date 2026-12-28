// What each of the eight aspects asks of a design, the principle behind it, its good, and the one test every design faces.
// Torian agreed the questions and principles on 2026-12-24 at 03:04Z and the tests at 03:09Z. This is their one copy: the
// skills and check-draft.ts print it. The order is EE-375's.
import { ASPECTS, type Aspect } from "./shape.ts";

export interface AspectAsks { readonly question: string; readonly principle: string; readonly good: string; readonly test: string }

export const ASKS: Readonly<Record<Aspect, AspectAsks>> = {
  purpose: {
    question: "What is this for the sake of?",
    principle: "The end is the measure of the means.",
    good: "right aim, which ranks above the rest",
    test: "Take the goal away. If nothing in the design changes, it fails.",
  },
  function: {
    question: "What can others count on it for, and what does it need to do that?",
    principle: "Nothing can give what it doesn't have.",
    good: "usefulness, speed and cost included",
    test: "Take away one thing it needs. It must refuse to run and name what's missing.",
  },
  authority: {
    question: "Who may see this, who may decide it, and who gave them that right?",
    principle: "A right comes only from someone who had it, and whoever uses it answers for it.",
    good: "justice: each decision belongs to the right person",
    test: "Trace each decision back to the person who gave the right. A broken chain fails.",
  },
  behavior: {
    question: "From here, what can happen next, and what can't?",
    principle: "Every change has a cause, and where a thing is now limits what comes next.",
    good: "lawfulness",
    test: "Try every event in every state. One with no answer, or a state it can never leave by accident, fails.",
  },
  structure: {
    question: "What is it, and what makes it the same thing tomorrow?",
    principle: "A thing is one thing, with one identity.",
    good: "truth to the thing",
    test: "Change everything about it that can change. If you can't tell it's the same thing, it fails.",
  },
  derivation: {
    question: "What follows from what we know, and what would change it?",
    principle: "A conclusion stands only as long as what it rests on.",
    good: "sound reasoning",
    test: "Delete everything worked out and rebuild it. Any difference fails.",
  },
  effects: {
    question: "What do we do or ask outside our own records, and how will we know it happened?",
    principle: "We can act on the outside, but only the outside can tell us what happened.",
    good: "faithfulness: what was decided happens, once",
    test: "Kill it halfway. It must finish the work once and know that it did.",
  },
  observation: {
    question: "What happened, who says so, and how would we find out if they were wrong?",
    principle: "A record proves something was said, not that it's true.",
    good: "honest memory",
    test: "Feed it a false record. If nothing could ever catch it, it fails.",
  },
};

/** The aspects as a person reads them, one block each, in order. Pure. */
export const askedOf = (): string => ASPECTS.map((a, i) => `${i + 1}. **${a[0]!.toUpperCase()}${a.slice(1)}.** ${ASKS[a].question} ${ASKS[a].principle}\n   Test: ${ASKS[a].test}`).join("\n");
