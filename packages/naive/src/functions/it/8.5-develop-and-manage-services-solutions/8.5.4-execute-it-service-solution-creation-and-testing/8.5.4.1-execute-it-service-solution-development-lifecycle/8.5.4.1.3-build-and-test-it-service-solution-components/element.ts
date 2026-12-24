import { E8_5_4_1, E8_5_4_1_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../../records/types/architecture-principle.record.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../../../records/types/instruction-file.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20812, name: "Build and test IT service/solution components"
// APQC PCF 8.0, element 20812, definition: "Building and testing new components required for the development of IT services and solutions."
// Ours, printed from the slots below, name: "Build and test each change to one single part of a software solution"
// Ours, printed from the slots below, definition: "Build and test each change to one single part of a software solution, so that one single part of a software solution is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that task 8.5.4.1.3 raises. Why it is made is stated by the requirement record and the bug record. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by a change request that task 8.5.4.1.3 raises. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, bug, architecture principle, instruction file and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_3: Element = {
  id: "8.5.4.1.3", level: 5, parent: E8_5_4_1,
  pcf_id: 20812,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("build and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangeRequest, words: "one single part of a software solution" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
    reason: proposed([{ record: Requirement }, { record: Bug }], TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
