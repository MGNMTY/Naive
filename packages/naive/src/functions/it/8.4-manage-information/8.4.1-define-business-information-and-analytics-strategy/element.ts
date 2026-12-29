import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_4, E13_8_4 } from "../../../capabilities/handles.ts";
import { E7_7_8 } from "../../../human-capital/handles.ts";
import { E8_1_5, E8_2_5, E8_3_8, E8_4, E8_4_1_3, E8_5_5, E8_7_6, E8_7_7, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_4_2 } from "../../../service-delivery/handles.ts";
import { DataCapability, DataCapabilityComputation, DataObjectivesAndGovernanceDecision, IntakeFinished, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const GoalNeedsMissingData = owed("goal-needs-missing-data", "trigger", "an event with no module yet", "a goal needs data the business does not hold");

// APQC PCF 8.0, element 20766, name: "Define business information and analytics strategy"
// APQC PCF 8.0, element 20766, definition: "Create an organization-wide strategy for the IT function by combining skills, technologies, applications, and processes in order to attain organizations objectives. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Set the strategy for using data to reach the business's goals"
// Ours, printed from the slots below, definition: "Set the strategy for using data to reach the business's goals, so that the separate choices about using data to reach the business's goals pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by data capability, which activity 8.4.1.3 computes. The approach chosen is stated by the data objectives and governance decision. What it chooses not to do is stated by the data objectives and governance decision. Why it should work is stated by the requirement record and the knowledge sources record. Whether it works is seen from data capability, which activity 8.4.1.3 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the goal, requirement, knowledge sources, connection, venture data model, metric, people and policy records. It is held to the decision rights record. The IT agent performs it. It writes the goal, decision rights, decision record, service request and request records. It records the data objectives and governance decision. It computes data capability."
export const e8_4_1: Element = {
  id: "8.4.1", level: 3, parent: E8_4,
  pcf_id: 20766,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: DataObjectivesAndGovernanceDecision, words: "using data to reach the business's goals" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    approach: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Requirement }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    progress: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataObjectivesAndGovernanceDecision, type: "stored", place: "inside" },
    { record: DataCapability, type: "computed", place: "inside", by: DataCapabilityComputation },
    { record: Goal, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ServiceRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Metric, place: "inside" },
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: GoalNeedsMissingData },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("attain organizations objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E7_7_8,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_1_5,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
