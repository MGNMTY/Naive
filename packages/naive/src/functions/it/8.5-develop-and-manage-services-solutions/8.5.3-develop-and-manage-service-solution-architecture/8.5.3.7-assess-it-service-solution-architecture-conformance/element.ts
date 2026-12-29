import { E8_5_3, E8_5_3_7, E8_5_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformance, ArchitectureConformanceComputation, ItAgent, PolicyExceptionRequest, SolutionArchitectureDecision } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";

// APQC PCF 8.0, element 20806, name: "Assess IT service/solution architecture conformance"
// APQC PCF 8.0, element 20806, definition: "Assessing functional compliance of the IT service/solution architecture. Safeguard compliance with guidelines for the architecture."
// Ours, printed from the slots below, name: "Carry out the assessment of the match between software as built and software as designed"
// Ours, printed from the slots below, definition: "Carry out the assessment of the match between software as built and software as designed, so that whether the match between software as built and software as designed is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the instruction file record. It is held against the architecture principle record and the solution architecture decision. The evidence is stated by the configuration item record. What was found is stated by architecture conformance, which activity 8.5.3.7 computes. Who judges is stated by the activity assignments record. What is done about it is stated by a policy exception request that activity 8.5.3.8 raises. It starts when the configuration item record is written or the solution architecture decision is taken. It reads the architecture principle, configuration item, instruction file and solution architecture records. It is held to the decision rights record. The IT agent performs it. It writes the instruction file record. It computes architecture conformance."
export const e8_5_3_7: Element = {
  id: "8.5.3.7", level: 4, parent: E8_5_3,
  pcf_id: 20806,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ArchitecturePrinciple, words: "the match between software as built and software as designed" }, {
    of: proposed([{ record: ConfigurationItem }, { record: InstructionFile }], TEMPLATE_DRAFT),
    against: proposed([{ record: ArchitecturePrinciple }, { decision: SolutionArchitectureDecision }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    found: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: PolicyExceptionRequest, raised_by: E8_5_3_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: ArchitectureConformance, type: "computed", place: "inside", by: ArchitectureConformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: SolutionArchitectureDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
