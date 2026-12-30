import { E13_5_1, E13_5_1_7, E13_5_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11107, name: "Develop training and communication plans"
// APQC PCF 8.0, element 11107, definition: "Creating plans for KM training plans and conveying the knowledge management strategy within the organization. Create training programs, sessions, and activities in order to familiarize employees and management with the concept of knowledge management."
// Ours, printed from the slots below, name: "Draw up the plan for teaching people to keep and reuse knowledge"
// Ours, printed from the slots below, definition: "Draw up the plan for teaching people to keep and reuse knowledge, so that those who work on teaching people to keep and reuse knowledge reach one result by a date, and each knows their part. The result it is meant to reach is stated by the KM strategy decision. The work that gets there is stated by the request record that activity 13.5.1.7 writes. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because the training plan has no field for what it takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. Its other object is the plan for telling people how the business keeps its knowledge, so that those who work on telling people how the business keeps its knowledge reach one result by a date, and each knows their part. The result it is meant to reach is stated by the KM strategy decision. The work that gets there is stated by the request record that activity 13.5.1.7 writes. Who does each part is stated by the employee communication record. By when each part is done is stated by the employee communication record. The money and hours it may use are stated by nothing, because no cost is set apart for telling people. What it takes for granted is stated by nothing, because nothing written says what this plan takes for granted. Whether it is on course is seen from km assessment, which activity 13.5.2.1 computes. It is approved only by the decision rights record. It starts when the KM strategy decision is taken. It reads the KM strategy record. It is held to the decision rights record. The capabilities agent performs it. It writes the request, project stakeholder register and employee communication records."
export const e13_5_1_7: Element = {
  id: "13.5.1.7", level: 4, parent: E13_5_1,
  pcf_id: 11107,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "teaching people to keep and reuse knowledge" }, {
    result: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Request, writer: E13_5_1_7 }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the training plan has no field for what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: EmployeeCommunication, words: "telling people how the business keeps its knowledge" }, {
      result: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
      work: proposed({ record: Request, writer: E13_5_1_7 }, TEMPLATE_DRAFT),
      who: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      dates: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      cost: proposed({ none: "no cost is set apart for telling people" }, TEMPLATE_DRAFT),
      assumptions: proposed({ none: "nothing written says what this plan takes for granted" }, TEMPLATE_DRAFT),
      progress: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [
    { record: Request, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: KmStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("familiarize employees", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
