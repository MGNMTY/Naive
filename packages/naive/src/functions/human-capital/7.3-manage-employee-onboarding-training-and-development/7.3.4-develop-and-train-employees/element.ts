import { E7_3, E7_3_4_1, E7_3_4_7 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { DevelopmentNeeds, DevelopmentNeedsComputation, HumanCapitalAgent, LearningEvaluation, LearningEvaluationComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { EmployeeCertificate } from "../../../../records/types/employee-certificate.record.ts";

const TrainingPlanAdopted = owed("training-plan-adopted", "trigger", "an event with no module yet", "a training plan is adopted");
const CertificateNearExpiry = owed("certificate-near-expiry", "trigger", "a schedule with no module yet", "a certificate nears expiry");

// APQC PCF 8.0, element 10473, name: "Develop and train employees"
// APQC PCF 8.0, element 10473, definition: "Establish organizational development needs for employees. Creating a link between employee and organizational development needs."
// Ours, printed from the slots below, name: "Plan and run the training in the business's work"
// Ours, printed from the slots below, definition: "Plan and run the training in the business's work, so that people can do what the business's work asks of them, and not only recall it. What people cannot do yet is stated by development needs, which activity 7.3.4.1 computes. Who is trained is stated by the training plan record. What they learn is stated by the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by learning evaluation, which activity 7.3.4.7 computes. It starts when a training plan is adopted or a certificate nears expiry. It reads the skill, people, process, postmortem, goal and obligation records. The human capital agent performs it. It writes the training record, training plan and employee certificate records. It computes development needs and learning evaluation."
export const e7_3_4: Element = {
  id: "7.3.4", level: 3, parent: E7_3,
  pcf_id: 10473,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("plan and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Skill, words: "the business's work" }, {
    gap: proposed({ computed: DevelopmentNeedsComputation, from: E7_3_4_1 }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: DevelopmentNeeds, type: "computed", place: "inside", by: DevelopmentNeedsComputation },
    { record: LearningEvaluation, type: "computed", place: "inside", by: LearningEvaluationComputation },
    { record: EmployeeCertificate, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TrainingPlanAdopted },
    { kind: "schedule", ref: CertificateNearExpiry },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
