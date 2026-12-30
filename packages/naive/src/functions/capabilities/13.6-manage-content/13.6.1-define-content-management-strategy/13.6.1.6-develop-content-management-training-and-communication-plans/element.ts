import { E13_6_1, E13_6_1_6, E13_6_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentIntelligenceComputation, ContentStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21653, name: "Develop content management training and communication plans"
// APQC PCF 8.0, element 21653, definition: "Developing training, change and communication plans to support the organization's content management practices. Define target audiences, required competencies, learning objectives, and delivery methods to ensure consistent understanding and adoption of content standards, tools, and workflows. Create communication strategies to promote awareness of content governance, reinforce expectations, and inform stakeholders of process updates, system changes, and best practices. Coordinate with internal partners to design training materials, schedule learning sessions, and disseminate communications that enable effective and compliant content creation, storage, use, and lifecycle management. Monitor participation, evaluate effectiveness, and continuously improve based on feedback and evolving organizational needs."
// Ours, printed from the slots below, name: "Draw up the plan for teaching people to write and use content by the rules"
// Ours, printed from the slots below, definition: "Draw up the plan for teaching people to write and use content by the rules, so that those who work on teaching people to write and use content by the rules reach one result by a date, and each knows their part. The result it is meant to reach is stated by the content strategy decision. The work that gets there is stated by the request record that activity 13.6.1.6 writes. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because the training plan has no field for what it takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. Its other object is the plan for telling people when the content rules change, so that those who work on telling people when the content rules change reach one result by a date, and each knows their part. The result it is meant to reach is stated by the content strategy decision. The work that gets there is stated by nothing, because the ask goes to Human Capital and no request carries it yet. Who does each part is stated by the employee communication record. By when each part is done is stated by the employee communication record. The money and hours it may use are stated by nothing, because no cost is set apart for telling people. What it takes for granted is stated by nothing, because nothing written says what this plan takes for granted. Whether it is on course is seen from content intelligence, which activity 13.6.1.8 computes. It is approved only by the decision rights record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the organizational change, project stakeholder register, request and employee communication records."
export const e13_6_1_6: Element = {
  id: "13.6.1.6", level: 4, parent: E13_6_1,
  pcf_id: 21653,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "teaching people to write and use content by the rules" }, {
    result: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Request, writer: E13_6_1_6 }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the training plan has no field for what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: EmployeeCommunication, words: "telling people when the content rules change" }, {
      result: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
      work: proposed({ none: "the ask goes to Human Capital and no request carries it yet" }, TEMPLATE_DRAFT),
      who: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      dates: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      cost: proposed({ none: "no cost is set apart for telling people" }, TEMPLATE_DRAFT),
      assumptions: proposed({ none: "nothing written says what this plan takes for granted" }, TEMPLATE_DRAFT),
      progress: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure consistent understanding", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
