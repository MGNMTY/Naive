import { E8_5_4, E8_5_4_1, E8_6_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAsked, DeploymentOutcomesComputation, ItAgent, SolutionArchitectureDecision } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { Handoff } from "../../../../../records/types/handoff.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20809, name: "Execute IT service/solution development lifecycle"
// APQC PCF 8.0, element 20809, definition: "Executing an information system, aiming to produce a high quality system that meets or exceeds customer expectations, reaches completion within time and cost estimates, and is inexpensive to maintain and cost-effective to enhance."
// Ours, printed from the slots below, name: "Run the process for making software from first need to finished package"
// Ours, printed from the slots below, definition: "Run the process for making software from first need to finished package, so that making software from first need to finished package comes out the same way each time, whoever does the work. What starts it is stated by the requirement record and the solution architecture decision. What it takes in is stated by the requirement record, the bug record and the product record. The steps are stated by the instruction file record. The rules it is held to are stated by the architecture principle record. What comes out is stated by a change request that activity 8.5.4.1 raises. Whether it goes right is seen from deployment outcomes, which activity 8.6.1.6 computes. Who answers for it is stated by the activity assignments record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the product, requirement, bug, architecture principle, instruction file, venture data model and version scope records. The IT agent performs it. It writes the handoff, change request and request records. It raises a change request."
export const e8_5_4_1: Element = {
  id: "8.5.4.1", level: 4, parent: E8_5_4,
  pcf_id: 20809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ChangeRequest, words: "making software from first need to finished package" }, {
    start: proposed([{ record: Requirement }, { decision: SolutionArchitectureDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Requirement }, { record: Bug }, { record: Product }], TEMPLATE_DRAFT),
    steps: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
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
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: VersionScope, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to produce a high quality system that meets or exceeds customer expectations", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
