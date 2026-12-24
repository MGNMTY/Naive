import { E8_5_4_1, E8_5_4_1_4, E8_5_4_1_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../../records/types/architecture-principle.record.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../../../records/types/instruction-file.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20813, name: "Integrate IT components and services"
// APQC PCF 8.0, element 20813, definition: "Combining the newly built IT component along with IT services in order to gain optimum output."
// Ours, printed from the slots below, name: "Build each change to the way new and existing software work together"
// Ours, printed from the slots below, definition: "Build each change to the way new and existing software work together, so that the way new and existing software work together is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that task 8.5.4.1.4 raises. Why it is made is stated by the requirement record. Whom and what it touches is stated by the change request record and the connection record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by a change request that task 8.5.4.1.5 raises. It starts when a solution architecture is decided or a requirement is scheduled. It reads the architecture principle, instruction file and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_4: Element = {
  id: "8.5.4.1.4", level: 5, parent: E8_5_4_1,
  pcf_id: 20813,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Connection, words: "the way new and existing software work together" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_4 }, TEMPLATE_DRAFT),
    reason: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ChangeRequest }, { record: Connection }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("gain optimum output", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
