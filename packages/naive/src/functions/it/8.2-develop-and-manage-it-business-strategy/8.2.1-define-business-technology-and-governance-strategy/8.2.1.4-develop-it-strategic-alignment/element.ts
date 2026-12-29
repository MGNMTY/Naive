import { E8_2_1, E8_2_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItAlignment, ItAlignmentComputation, TechnologyStrategyDecision } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 20657, name: "Develop IT strategic alignment"
// APQC PCF 8.0, element 20657, definition: "Developing the process of aligning the organization's business divisions and staff members with the organization's planned objectives for IT."
// Ours, printed from the slots below, name: "Make the assessment of the fit between IT and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between IT and the business's goals, so that whether the fit between IT and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the technology strategy decision. It is held against the goal record and the strategic initiative record. The evidence is stated by the technology strategy decision and the project record. What was found is stated by it alignment, which activity 8.2.1.4 computes. Who judges is stated by nothing, because code works out the fit from the records. What is done about it is stated by the technology strategy decision. It starts when the technology strategy decision is taken. It reads the goal, strategic initiative and technology strategy records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the strategic initiative record. It computes it alignment."
export const e8_2_1_4: Element = {
  id: "8.2.1.4", level: 4, parent: E8_2_1,
  pcf_id: 20657,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Goal, words: "the fit between IT and the business's goals" }, {
    of: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    evidence: proposed([{ decision: TechnologyStrategyDecision }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItAlignmentComputation, from: E8_2_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the fit from the records" }, TEMPLATE_DRAFT),
    next: proposed({ decision: TechnologyStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItAlignment, type: "computed", place: "inside", by: ItAlignmentComputation },
    { record: StrategicInitiative, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: TechnologyStrategyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
