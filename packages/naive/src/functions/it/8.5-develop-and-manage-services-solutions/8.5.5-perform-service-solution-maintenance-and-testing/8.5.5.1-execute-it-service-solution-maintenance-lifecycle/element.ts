import { E8_5_5, E8_5_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { Handoff } from "../../../../../records/types/handoff.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20818, name: "Execute IT service/solution maintenance lifecycle"
// APQC PCF 8.0, element 20818, definition: "Executing IT service/solution maintenance lifecycle in order to reduce maintenance costs and increase reliability of IT infrastructure concerning service/solution related problems."
// Ours, printed from the slots below, name: "Run the process for repairing software from first report to finished fix"
// Ours, printed from the slots below, definition: "Run the process for repairing software from first report to finished fix, so that repairing software from first report to finished fix comes out the same way each time, whoever does the work. What starts it is stated by the bug record and the support case record. What it takes in is stated by the bug record, the support case record and the configuration item record. The steps are stated by the instruction file record. The rules it is held to are stated by the architecture principle record. What comes out is stated by a change request that activity 8.5.5.1 raises. Whether it goes right is seen from the bug record. Who answers for it is stated by the activity assignments record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, support case, product and configuration item records. The IT agent performs it. It writes the handoff, change request and request records. It raises a change request."
export const e8_5_5_1: Element = {
  id: "8.5.5.1", level: 4, parent: E8_5_5,
  pcf_id: 20818,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Bug, words: "repairing software from first report to finished fix" }, {
    start: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Bug }, { record: SupportCase }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    steps: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    result: proposed({ request: ChangeAsked, raised_by: E8_5_5_1 }, TEMPLATE_DRAFT),
    watched: proposed({ record: Bug }, TEMPLATE_DRAFT),
    owner: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: Handoff, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("reduce maintenance costs", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
