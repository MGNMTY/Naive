// The exchange kept once a claimant has been told the answer to their claim. The letter itself is an artifact, and an
// artifact names the records it was built from, so a letter counts for a claim only when it was built from that claim and
// its decision and from no other claim. One exchange is kept for each answer: the same letter in a second format is not a
// second one, and a claim that is decided again gets a new exchange when a letter built after that decision goes out.
//
// Not built: sending the letter. No send task runs yet, so a person sends it and marks it published.

import { create, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { CLAIM_DECISION, held, pathOf, record } from "../../../activity-tasks.ts";
import { decidedClaims } from "../../warranty-claims.ts";

/** What sort of exchange an answer is, on each channel a customer can ask to be answered on. */
const KIND: Readonly<Record<Exclude<NonNullable<SupportCase["reply_channel"]>, "not-wanted">, Interaction["kind"]>> = {
  email: "email", chat: "message", phone: "call", form: "message", "in-app": "message", community: "post", social: "message", "text-message": "message", letter: "message", "in-person": "meeting",
};
const SAID = { approve: "approved", reject: "rejected" } as const;

/** The letter that told one claim's answer, the earliest when there are several, or undefined while none went out. */
const letterOn = (f: Facts, claim: SupportCase, decision: DecisionRecord): Artifact | undefined => {
  const own = [pathOf(SupportCase, claim.id), pathOf(DecisionRecord, decision.id)];
  const ofAClaim = (path: string): boolean => path.startsWith(`${placeOf(SupportCase)}/`) || path.startsWith(`${placeOf(DecisionRecord)}/${CLAIM_DECISION}`);
  const tells = (a: Artifact): boolean => {
    const from = a.built_from.map((b) => b.record);
    return own.every((path) => from.includes(path)) && from.every((path) => own.includes(path) || !ofAClaim(path));
  };
  return held(f, Artifact).filter((a) => a.published === true && tells(a) && (!decision.decided_at || Date.parse(a.built_at) >= Date.parse(decision.decided_at)))
    .toSorted((a, b) => Date.parse(a.built_at) - Date.parse(b.built_at))[0];
};

export const answersThatWentOut = (f: Facts): readonly Rec[] => decidedClaims(f).flatMap(({ claim, decision, answer }) => {
  const letter = letterOn(f, claim, decision), asked = claim.reply_channel;
  return letter ? [record({
    id: `warranty-answer-${claim.id}-${decision.version ?? 1}`, happened_at: letter.built_at, kind: KIND[asked === undefined || asked === "not-wanted" ? claim.channel : asked], direction: "outbound",
    about: `The warranty claim ${claim.id} was ${SAID[answer]}`, customer: claim.customer,
  })] : [];
});

export const tellTheClaimant = task.code.compute({ title: "Keep that the claimant was told", act: create(Interaction), reads: [DecisionRecord, SupportCase], mayRead: [Artifact], compute: answersThatWentOut });
