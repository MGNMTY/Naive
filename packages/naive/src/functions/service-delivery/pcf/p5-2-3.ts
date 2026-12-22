// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_2, E5_2_1_5, E5_2_3, E5_2_3_1, E5_2_3_2, E5_2_3_3, E5_2_3_6, E5_2_3_7, E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "./handles.ts";
import { E6_2_1, E6_2_2, E6_3_2 } from "../../customer-service/pcf/handles.ts";
import { E8_1_5, E8_1_6, E8_5_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_4_5 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, KnowledgeTemplate, PlanTemplate, ScheduleTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeliveryReadinessComputation = owed("delivery-readiness", "computation", "a computation with no module yet");
const ServicePerformanceComputation = owed("service-performance", "computation", "a computation with no module yet");
const SkillGapComputation = owed("skill-gap", "computation", "a computation with no module yet");
const TrainingEffectivenessComputation = owed("training-effectiveness", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const DeliveryReadiness = owed("delivery-readiness", "record-type", "a derived record type with no module yet");
const SkillGap = owed("skill-gap", "record-type", "a derived record type with no module yet");
const TrainingEffectiveness = owed("training-effectiveness", "record-type", "a derived record type with no module yet");
const DeliveryTrainingRequest = owed("delivery-training", "request", "a request kind with no module yet", "delivery training");
const TrainingMaterialsRequest = owed("training-materials", "request", "a request kind with no module yet", "training materials");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AgentJoinedDelivery = owed("agent-joined-delivery", "trigger", "an event with no module yet", "a new agent joins delivery");
const PersonJoinedDelivery = owed("person-joined-delivery", "trigger", "an event with no module yet", "a new person joins delivery");
const ServiceOfferProcedureChanged = owed("service-offer-procedure-changed", "trigger", "an event with no module yet", "the procedure of a service offer changes");
const SkillGapNamedMissingSkill = owed("skill-gap-named-missing-skill", "trigger", "an event with no module yet", "the skill gap names a missing skill");

// APQC PCF 8.0, element 12127, name: "Enable service delivery resources"
// APQC PCF 8.0, element 12127, definition: "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training."
// Ours, printed from the slots below, name: "Arrange the training in delivering each service"
// Ours, printed from the slots below, definition: "Arrange the training in delivering each service, so that people can do what delivering each service asks of them, and not only recall it. What people cannot do yet is stated by skill gap, which activity 5.2.1.5 computes. Who is trained is stated by a delivery training request that activity 5.2.3.1 raises. What they learn is stated by the service offer record and a training materials request that activity 5.2.3.2 raises. When it happens, and who gives it, is stated by a delivery training request that activity 5.2.3.3 raises. That they can do it now is shown by delivery readiness, which activity 5.2.3.6 computes and training effectiveness, which activity 5.2.3.7 computes. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer, skill gap, people and training record records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request and a training materials request. It computes delivery readiness and training effectiveness."
export const e5_2_3: Element = {
  id: "5.2.3", level: 3, parent: E5_2,
  pcf_id: 12127,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ServiceOffer, words: "delivering each service" }, {
    gap: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    who: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    content: proposed([{ record: ServiceOffer }, { request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }], TEMPLATE_DRAFT),
    when: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, TEMPLATE_DRAFT),
    worked: proposed([{ computed: DeliveryReadinessComputation, from: E5_2_3_6 }, { computed: TrainingEffectivenessComputation, from: E5_2_3_7 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeliveryReadiness, type: "computed", place: "inside", by: DeliveryReadinessComputation },
    { record: TrainingEffectiveness, type: "computed", place: "inside", by: TrainingEffectivenessComputation },
    { record: DeliveryTrainingRequest, type: "stored", place: "inside" },
    { record: TrainingMaterialsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: People, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceOfferProcedureChanged },
    { kind: "event", ref: PersonJoinedDelivery },
    { kind: "event", ref: AgentJoinedDelivery },
    { kind: "event", ref: SkillGapNamedMissingSkill },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable resources to provide service delivery to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E8_5_5,"kind":"mechanism"},{"to":E6_3_2,"kind":"mechanism"},{"to":E8_1_5,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E1_3_5,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E5_4_1,"kind":"mechanism"},{"to":E8_1_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 12128, name: "Develop service delivery training plan"
// APQC PCF 8.0, element 12128, definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training."
// Ours, printed from the slots below, name: "Develop the plan for training people to deliver each service"
// Ours, printed from the slots below, definition: "Develop the plan for training people to deliver each service, so that those who work on training people to deliver each service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the training plan record and skill gap, which activity 5.2.1.5 computes. The work that gets there is stated by a delivery training request that activity 5.2.3.1 raises and the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because a training plan does not list what it takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer, skill gap and people records. It is held to the decision rights record. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_1: Element = {
  id: "5.2.3.1", level: 4, parent: E5_2_3,
  pcf_id: 12128,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "training people to deliver each service" }, {
    result: proposed([{ record: TrainingPlan }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    work: proposed([{ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a training plan does not list what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12129, name: "Develop training materials"
// APQC PCF 8.0, element 12129, definition: "Developing materials necessary to provide comprehensive training for the skills or behavior needed to deliver services. This can be any number for formats such as classroom or computer based training."
// Ours, printed from the slots below, name: "Write down the knowledge about what trainees must know to deliver a service"
// Ours, printed from the slots below, definition: "Write down the knowledge about what trainees must know to deliver a service, so that what was learned about what trainees must know to deliver a service is used by those who were not there. What was learned is stated by the service offer record and the knowledge article record. That it is so is shown by service performance, which process 5.3.4 computes. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through a training materials request that activity 5.2.3.2 raises and the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer record. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a training materials request."
export const e5_2_3_2: Element = {
  id: "5.2.3.2", level: 4, parent: E5_2_3,
  pcf_id: 12129,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ServiceOffer, words: "what trainees must know to deliver a service" }, {
    learned: proposed([{ record: ServiceOffer }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingMaterialsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceOffer, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide comprehensive training for the skills or behavior needed to deliver services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12131, name: "Manage training schedule"
// APQC PCF 8.0, element 12131, definition: "Providing training to the employee within a manageable timeframe to meet the needs of both the individual and the organization."
// Ours, printed from the slots below, name: "Keep the schedule for training people who deliver services"
// Ours, printed from the slots below, definition: "Keep the schedule for training people who deliver services, so that everyone and everything training people who deliver services needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a delivery training request that activity 5.2.3.1 raises. When each item starts and ends is stated by a delivery training request that activity 5.2.3.3 raises and the training plan record. Who and what each item needs is stated by the training plan record. What must come before what is stated by nothing, because no record says which training must come before which. What gives way when two collide is stated by nothing, because no record says what gives way when training and delivery fall in the same hours. An item is moved only by the decision rights record. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the delivery training and people records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_3: Element = {
  id: "5.2.3.3", level: 4, parent: E5_2_3,
  pcf_id: 12131,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: TrainingPlan, words: "training people who deliver services" }, {
    items: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    times: proposed([{ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    uses: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which training must come before which" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when training and delivery fall in the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the needs of both the individual", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12132, name: "Deliver operations training"
// APQC PCF 8.0, element 12132, definition: "Educating service delivery personnel on all aspects of the operations process of the organization."
// Ours, printed from the slots below, name: "Give the training in the day-to-day running of a service"
// Ours, printed from the slots below, definition: "Give the training in the day-to-day running of a service, so that people can do what the day-to-day running of a service asks of them, and not only recall it. What people cannot do yet is stated by skill gap, which activity 5.2.1.5 computes. Who is trained is stated by a delivery training request that activity 5.2.3.1 raises. What they learn is stated by the service offer record and a training materials request that activity 5.2.3.2 raises. When it happens, and who gives it, is stated by a delivery training request that activity 5.2.3.3 raises. That they can do it now is shown by the training record and delivery readiness, which activity 5.2.3.6 computes. It starts when the training materials request is raised. It reads the delivery training and training materials records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_4: Element = {
  id: "5.2.3.4", level: 4, parent: E5_2_3,
  pcf_id: 12132,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ServiceOffer, words: "the day-to-day running of a service" }, {
    gap: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    who: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    content: proposed([{ record: ServiceOffer }, { request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }], TEMPLATE_DRAFT),
    when: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, TEMPLATE_DRAFT),
    worked: proposed([{ record: TrainingRecord }, { computed: DeliveryReadinessComputation, from: E5_2_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: TrainingMaterialsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12133, name: "Deliver technical training"
// APQC PCF 8.0, element 12133, definition: "Ensuring that all personnel are trained on all technical aspects of service delivery to include compliance with constraints on how advanced technologies including artificial intelligence (AI) are used."
// Ours, printed from the slots below, name: "Give the training in the technical side of a service and the limits on using AI"
// Ours, printed from the slots below, definition: "Give the training in the technical side of a service and the limits on using AI, so that people can do what the technical side of a service and the limits on using AI asks of them, and not only recall it. What people cannot do yet is stated by skill gap, which activity 5.2.1.5 computes. Who is trained is stated by a delivery training request that activity 5.2.3.1 raises. What they learn is stated by a training materials request that activity 5.2.3.2 raises and the policy record. When it happens, and who gives it, is stated by a delivery training request that activity 5.2.3.3 raises. That they can do it now is shown by the training record and delivery readiness, which activity 5.2.3.6 computes. It starts when the training materials request is raised. It reads the delivery training and training materials records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_5: Element = {
  id: "5.2.3.5", level: 4, parent: E5_2_3,
  pcf_id: 12133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ServiceOffer, words: "the technical side of a service and the limits on using AI" }, {
    gap: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    who: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    content: proposed([{ request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }, { record: Policy }], TEMPLATE_DRAFT),
    when: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, TEMPLATE_DRAFT),
    worked: proposed([{ record: TrainingRecord }, { computed: DeliveryReadinessComputation, from: E5_2_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: TrainingMaterialsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20057, name: "Perform skill and capability testing"
// APQC PCF 8.0, element 20057, definition: "Verifying that training provided to the person was successful through the administration testing and the application of skills for practical use."
// Ours, printed from the slots below, name: "Make the assessment of each person's ability to deliver a service"
// Ours, printed from the slots below, definition: "Make the assessment of each person's ability to deliver a service, so that whether each person's ability to deliver a service is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against the service offer record. The evidence is stated by the training record. What was found is stated by delivery readiness, which activity 5.2.3.6 computes. Who judges is stated by nothing, because a training record holds the score and not who judged it. What is done about it is stated by a delivery training request that activity 5.2.3.1 raises. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer, people and training record records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes delivery readiness."
export const e5_2_3_6: Element = {
  id: "5.2.3.6", level: 4, parent: E5_2_3,
  pcf_id: 20057,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: People, words: "each person's ability to deliver a service" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ computed: DeliveryReadinessComputation, from: E5_2_3_6 }, TEMPLATE_DRAFT),
    by: proposed({ none: "a training record holds the score and not who judged it" }, TEMPLATE_DRAFT),
    next: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryReadiness, type: "computed", place: "inside", by: DeliveryReadinessComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12135, name: "Evaluate training effectiveness"
// APQC PCF 8.0, element 12135, definition: "Eliciting feedback from various sources to evaluate the training provided. This can be achieved through testing and the practical application of skills. Additionally, manager or student feedback can be garnered to evaluate training effectiveness."
// Ours, printed from the slots below, name: "Make the assessment of the training given to people who deliver services"
// Ours, printed from the slots below, definition: "Make the assessment of the training given to people who deliver services, so that whether the training given to people who deliver services is good enough is known from evidence, and something is done about it. What is looked at is stated by the training record. It is held against the training plan record. The evidence is stated by the training record. What was found is stated by training effectiveness, which activity 5.2.3.7 computes. Who judges is stated by nothing, because code works the figure out and no record names a person who judges it. What is done about it is stated by nothing, because the design names nothing that follows when training does not work. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the training record record. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes training effectiveness."
export const e5_2_3_7: Element = {
  id: "5.2.3.7", level: 4, parent: E5_2_3,
  pcf_id: 12135,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingRecord, words: "the training given to people who deliver services" }, {
    of: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    against: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ computed: TrainingEffectivenessComputation, from: E5_2_3_7 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figure out and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ none: "the design names nothing that follows when training does not work" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingEffectiveness, type: "computed", place: "inside", by: TrainingEffectivenessComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TrainingRecord, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to evaluate training effectiveness", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
