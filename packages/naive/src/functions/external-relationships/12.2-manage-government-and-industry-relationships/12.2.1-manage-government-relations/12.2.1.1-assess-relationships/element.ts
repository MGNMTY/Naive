import { E12_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, ResponsibleExecutiveDecision, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { RelationshipAssessment } from "../../../../../records/types/relationship-assessment.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12869, name: "Assess relationships"
// APQC PCF 8.0, element 12869, definition: "Ascertaining how the business entity relates to all levels of government. Identify areas that needs further growth and resources to foster those relationships."
// Ours, printed from the slots below, name: "Make the assessment of the business's standing with each level of government"
// Ours, printed from the slots below, definition: "Make the assessment of the business's standing with each level of government, so that whether the business's standing with each level of government is good enough is known from evidence, and something is done about it. What is looked at is stated by the relationship record. It is held against the stakeholder profile record. The evidence is stated by the obligation record, the risk record and the industry anatomy record. What was found is stated by the relationship record. Who judges is stated by the activity assignments record. What is done about it is stated by the responsible executive decision. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk or a relationship's review falls due. It reads the stakeholder profile, obligation, risk and industry anatomy records. It is held to the delegation, decision rights and publication policy records. The external relationships agent performs it. It writes the relationship and relationship assessment records."
export const e12_2_1_1: Element = {
  id: "12.2.1.1", level: 4, parent: E12_2_1,
  pcf_id: 12869,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Relationship, words: "the business's standing with each level of government" }, {
    of: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Obligation }, { record: Risk }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    found: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: ResponsibleExecutiveDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: RelationshipAssessment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
