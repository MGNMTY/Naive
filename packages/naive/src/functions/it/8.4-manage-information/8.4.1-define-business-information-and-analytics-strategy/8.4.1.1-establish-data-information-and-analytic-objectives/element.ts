import { E8_4_1, E8_4_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataCapability, DataCapabilityComputation, DataObjectivesAndGovernanceDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20767, name: "Establish data, information, and analytic objectives"
// APQC PCF 8.0, element 20767, definition: "Implementing strategies for securing and ensuring the privacy of data flows throughout the organization. Create protocols and guidelines for individual IT components. Outline analytic objectives in order to avoid misuse of information."
// Ours, printed from the slots below, name: "Set each goal for what the business wants to learn from its data"
// Ours, printed from the slots below, definition: "Set each goal for what the business wants to learn from its data, so that everyone working on what the business wants to learn from its data can tell what is meant to become true, and whether it has. What is true once it is met is stated by the data objectives and governance decision. The figure that shows it is stated by data capability, which activity 8.4.1.3 computes. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the goal, requirement, data capability, venture data model and metric records. It is held to the decision rights record. The founder performs it. It writes the goal and request records. It records the data objectives and governance decision."
export const e8_4_1_1: Element = {
  id: "8.4.1.1", level: 4, parent: E8_4_1,
  pcf_id: 20767,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "what the business wants to learn from its data" }, {
    true_when: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    measure: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataObjectivesAndGovernanceDecision, type: "stored", place: "inside" },
    { record: Goal, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: DataCapability, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
