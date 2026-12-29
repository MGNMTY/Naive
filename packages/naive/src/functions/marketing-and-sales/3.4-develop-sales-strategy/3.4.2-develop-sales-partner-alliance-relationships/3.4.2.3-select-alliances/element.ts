import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AllianceProgramDecision, Founder } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

export const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10140, name: "Select alliances"
// APQC PCF 8.0, element 10140, definition: "Choosing alliance partners using the selected programs and methodology. Select the most feasible and profitable alliance partners, based on Design alliance programs and methods for selecting and managing relationships [10139] and through a careful scrutiny of the potential alliance."
// Ours, printed from the slots below, name: "Make the decision about which companies become sales partners"
// Ours, printed from the slots below, definition: "Make the decision about which companies become sales partners, so that the choice about which companies become sales partners is made once, by the one who may make it, for reasons that can be read later. The question is stated by the alliance program decision. What could be chosen is stated by the relationship record. The options are judged by the alliance program decision. What is known about each option is stated by the relationship record and the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when the alliance program decision is taken. It reads the relationship, alliance program, risk, channel, partner and decision record records. It is held to the publication policy and decision rights records. The founder performs it. It writes the relationship and decision record records."
export const e3_4_2_3: Element = {
  id: "3.4.2.3", level: 4, parent: E3_4_2,
  pcf_id: 10140,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "which companies become sales partners" }, {
    question: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Relationship }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: AllianceProgramDecision, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Partner, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
