import { E8_5_5_1, E8_5_5_1_1, E8_5_5_1_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../../records/types/activity-assignments.record.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20819, name: "Assess IT remediation"
// APQC PCF 8.0, element 20819, definition: "Evaluate plans to address information technology environmental adulteration for rectification efforts."
// Ours, printed from the slots below, name: "Carry out the assessment of the proposed repair of faulty software"
// Ours, printed from the slots below, definition: "Carry out the assessment of the proposed repair of faulty software, so that whether the proposed repair of faulty software is good enough is known from evidence, and something is done about it. What is looked at is stated by the bug record and the support case record. It is held against the requirement record. The evidence is stated by the configuration item record and the support case record. What was found is stated by a change request that task 8.5.5.1.1 raises. Who judges is stated by the activity assignments record. What is done about it is stated by a change request that task 8.5.5.1.3 raises. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_1: Element = {
  id: "8.5.5.1.1", level: 5, parent: E8_5_5_1,
  pcf_id: 20819,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Bug, words: "the proposed repair of faulty software" }, {
    of: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to address information technology environmental adulteration for rectification efforts", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
