import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E7_2, E7_2_3, E7_2_4, E7_7_7, E7_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ConsentLimitsControl, HumanCapitalAgent, RetentionDatePassed } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { BackgroundCheck } from "../../../../records/types/background-check.record.ts";
import { JobRequisition } from "../../../../records/types/job-requisition.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CandidateEnteredPool = owed("candidate-entered-pool", "trigger", "an event with no module yet", "a candidate enters the pool");

// APQC PCF 8.0, element 10444, name: "Manage applicant information"
// APQC PCF 8.0, element 10444, definition: "Creating and maintaining a system for managing the information of applicants. Create records for all candidates who apply. Maintain and track information through the use applicant-tracking systems."
// Ours, printed from the slots below, name: "Manage the information about candidates, from application to removal"
// Ours, printed from the slots below, definition: "Manage the information about candidates, from application to removal, so that anyone who may see it can rely on what is on record about candidates, from application to removal. What it says is stated by the relationship record. Where it comes from is stated by the relationship record. What it is used for is stated by the job requisition record. That it is right is shown by the relationship record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a candidate enters the pool or a retention date passes. It reads the relationship, obligation and connection records. It is held to the consent rule record. The human capital agent performs it. It writes the relationship, background check and job requisition records."
export const e7_2_5: Element = {
  id: "7.2.5", level: 3, parent: E7_2,
  pcf_id: 10444,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.42), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "candidates, from application to removal" }, {
    holds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    source: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    used_for: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: BackgroundCheck, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentLimitsControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CandidateEnteredPool },
    { kind: "schedule", ref: RetentionDatePassed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_2_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_2_4,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E7_7_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
