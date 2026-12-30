import { E13_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 11152, name: "Assess connection to other initiatives"
// APQC PCF 8.0, element 11152, definition: "Correlating the change initiative with the other initiatives. Create an alignment between the goals and objectives of the change process and that of the other initiatives."
// Ours, printed from the slots below, name: "Make the assessment of the fit between a change and other work under way"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between a change and other work under way, so that whether the fit between a change and other work under way is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record and the project record. It is held against the change plan record. The evidence is stated by the strategic initiative record and the project record. What was found is stated by the change plan record. Who judges is stated by the change plan record. What is done about it is stated by the change plan record. It starts when the change plan is accepted. It reads the organizational change, change plan, strategic initiative and project records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record."
export const e13_4_2_1: Element = {
  id: "13.4.2.1", level: 4, parent: E13_4_2,
  pcf_id: 11152,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.63), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ChangePlan, words: "the fit between a change and other work under way" }, {
    of: proposed([{ record: StrategicInitiative }, { record: Project }], TEMPLATE_DRAFT),
    against: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: StrategicInitiative }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
