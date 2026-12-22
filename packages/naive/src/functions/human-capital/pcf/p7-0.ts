// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { WorkerTemplate } from "../../metamodel/head-nouns.ts";
import { People } from "../../../records/types/people.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10007, name: "Develop and Manage Human Resources"
// APQC PCF 8.0, element 10007, definition: "Delivering processes traditionally defined as \"human resources\". Process groups include those related to developing and maintaining workforce strategy, recruiting employees, developing and counseling employees, managing employee relations, rewarding and retaining employees, redeploying and retiring employees, managing employee information, and managing employee communications."
// Ours, printed from the slots below, name: "Hire and manage each worker in the business"
// Ours, printed from the slots below, definition: "Hire and manage each worker in the business, so that the right person does the work of the business, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by the relationship record and the people record. What work they do is stated by the role record and the team plan record. What they can do is stated by the skill record. What they are promised is stated by the employment contract record and the compensation plan record. What they want next is stated by the training plan record."
export const e7: Element = {
  id: "7.0", level: 1, parent: BUSINESS,
  pcf_id: 10007,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("hire and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(WorkerTemplate, { of: People, words: "the business" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    stage: proposed([{ record: Relationship }, { record: People }], TEMPLATE_DRAFT),
    work: proposed([{ record: Role }, { record: TeamPlan }], TEMPLATE_DRAFT),
    able: proposed({ record: Skill }, TEMPLATE_DRAFT),
    terms: proposed([{ record: EmploymentContract }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    wants: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
