import { E8_5_1, E8_5_3_7, E8_5_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformanceComputation, ChangeAsked, ItAgent } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 20787, name: "Define IT service/solution development processes/standards"
// APQC PCF 8.0, element 20787, definition: "Establishing the methods and processes as the foundation for developing new IT platforms, components, software, and explore new standards for better IT usage in the organization."
// Ours, printed from the slots below, name: "Write the process for building software to one standard"
// Ours, printed from the slots below, definition: "Write the process for building software to one standard, so that building software to one standard comes out the same way each time, whoever does the work. What starts it is stated by the requirement record. What it takes in is stated by the architecture principle record and the constraints record. The steps are stated by the instruction file record. The rules it is held to are stated by the architecture principle record and the constraints record. What comes out is stated by a change request that activity 8.5.4.1 raises. Whether it goes right is seen from architecture conformance, which activity 8.5.3.7 computes. Who answers for it is stated by the instruction file record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the architecture principle and constraints records. It is held to the decision rights record. The IT agent performs it. It writes the instruction file record."
export const e8_5_1_2: Element = {
  id: "8.5.1.2", level: 4, parent: E8_5_1,
  pcf_id: 20787,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: InstructionFile, words: "building software to one standard" }, {
    start: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }], TEMPLATE_DRAFT),
    steps: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }], TEMPLATE_DRAFT),
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InstructionFile, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
