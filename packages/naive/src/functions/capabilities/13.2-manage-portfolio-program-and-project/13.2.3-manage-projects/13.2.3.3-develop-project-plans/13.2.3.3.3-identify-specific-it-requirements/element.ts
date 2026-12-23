import { E13_2_3_3, E13_2_3_3_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ItRequirementsRequest } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 11124, name: "Identify specific IT requirements"
// APQC PCF 8.0, element 11124, definition: "Determining the IT requirements for specific business projects. Identify the requirements of computers and telecommunications equipment to store, retrieve, transmit, and manipulate data related to the project. Consider factors such as functional requirements, design requirements, project phases, and project schedule."
// Ours, printed from the slots below, name: "Write each requirement of the IT a project needs"
// Ours, printed from the slots below, definition: "Write each requirement of the IT a project needs, so that whoever makes the IT a project needs, and whoever checks it, mean the same thing by done. What must hold is stated by an IT requirements request that task 13.2.3.3.3 raises. Where it comes from is stated by the project record and the requirement record. What must meet it is stated by an IT requirements request that task 13.2.3.3.3 raises. By when it must hold is stated by the project record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when the project record is written. It reads the project and requirement records. It is held to the portfolio governance record. The capabilities agent performs it. It raises an IT requirements request."
export const e13_2_3_3_3: Element = {
  id: "13.2.3.3.3", level: 5, parent: E13_2_3_3,
  pcf_id: 11124,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ItRequirementsRequest, words: "the IT a project needs" }, {
    must_hold: proposed({ request: ItRequirementsRequest, raised_by: E13_2_3_3_3 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ request: ItRequirementsRequest, raised_by: E13_2_3_3_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRequirementsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
