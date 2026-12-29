import { E12_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, JoinKeepOrLeaveDecision, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12879, name: "Evaluate the requirements for strategic relationships"
// APQC PCF 8.0, element 12879, definition: "Determining the requirements to enter in to an agreement with trade or industry agencies. Discover what activities or processes can be conducted to provide the best mutual outcome."
// Ours, printed from the slots below, name: "Make the decision about joining a trade or industry group"
// Ours, printed from the slots below, definition: "Make the decision about joining a trade or industry group, so that the choice about joining a trade or industry group is made once, by the one who may make it, for reasons that can be read later. The question is stated by the join, keep or leave decision. What could be chosen is stated by the stakeholder profile record and the industry anatomy record. The options are judged by the goal record and the budget record. What is known about each option is stated by the relationship record and the money summary record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when a trade group is proposed, a membership's renewal falls due or a membership's review shows it no longer serves its purpose. It reads the partner, industry anatomy, stakeholder profile, goal, budget and money summary records. It is held to the decision rights record. The external relationships agent performs it. It writes the relationship record. It records the join, keep or leave decision."
export const e12_2_3_1: Element = {
  id: "12.2.3.1", level: 4, parent: E12_2_3,
  pcf_id: 12879,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "joining a trade or industry group" }, {
    question: proposed({ decision: JoinKeepOrLeaveDecision }, TEMPLATE_DRAFT),
    options: proposed([{ record: StakeholderProfile }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Relationship }, { record: MoneySummary }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JoinKeepOrLeaveDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Partner, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E12_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide the best mutual outcome", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
