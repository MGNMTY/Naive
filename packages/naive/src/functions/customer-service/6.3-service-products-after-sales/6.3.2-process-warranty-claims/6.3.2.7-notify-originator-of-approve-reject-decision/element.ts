import { E6_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, CustomerServiceAgent, ReplyDocument } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20103, name: "Notify originator of approve/reject decision"
// APQC PCF 8.0, element 20103, definition: "Contacting the originator of whether the warranty claim has been approved or rejected."
// Ours, printed from the slots below, name: "Send the communication about the answer to a warranty claim"
// Ours, printed from the slots below, definition: "Send the communication about the answer to a warranty claim, so that the people the answer to a warranty claim matters to know what they need to know, in time to use it. Whom it is for is stated by the support case record and the relationship record. What it says is stated by the reply record and the approve or reject claim decision. In whose name it is sent is stated by nothing, because no record says in whose name a private reply is sent. Where and when it reaches them is stated by the support case record and the support policy record. What it changed is seen from the support case record. It goes out only once approved by the decision rights record. It starts when the support case record is written, the approve or reject claim decision is taken or the decision record record is written. It reads the support case, approve or reject claim, relationship, artifact and decision record records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the interaction record. It compiles reply."
export const e6_3_2_7: Element = {
  id: "6.3.2.7", level: 4, parent: E6_3_2,
  pcf_id: 20103,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.61), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ApproveOrRejectClaimDecision, words: "the answer to a warranty claim" }, {
    audience: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    message: proposed([{ record: ReplyDocument }, { decision: ApproveOrRejectClaimDecision }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name a private reply is sent" }, TEMPLATE_DRAFT),
    channel: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ApproveOrRejectClaimDecision, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Artifact, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
