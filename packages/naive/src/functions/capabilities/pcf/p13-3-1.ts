// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_3, E13_3_1, E13_3_1_1, E13_3_1_3, E13_3_2_1_1, E13_3_2_2_1, E13_3_4_5, E13_6_5, E13_6_6 } from "./handles.ts";
import { E10_1_4, E10_2_4 } from "../../assets/pcf/handles.ts";
import { E8_5_5, E8_6_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_1, E4_3_2, E4_3_3 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, CompetenceTemplate, ControlTemplate, DesignTemplate, MetricTemplate, PlanTemplate, ProcessTemplate, RequirementTemplate, RiskTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EqmsAssessmentComputation = owed("eqms-assessment", "computation", "a computation with no module yet");
const QualityEvaluationComputation = owed("quality-evaluation", "computation", "a computation with no module yet");
const DispositionDecision = owed("disposition", "decision", "a decision kind with no module yet", "disposition of a test result");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");
const ProductRequirementRequest = owed("product-requirement", "request", "a request kind with no module yet", "product requirement");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProcessPublished = owed("process-published", "trigger", "an event with no module yet", "a process is published");
const RequirementAccepted = owed("requirement-accepted", "trigger", "an event with no module yet", "a requirement is accepted in Products");
const SupportCasesCrossedLine = owed("support-cases-crossed-line", "trigger", "an event with no module yet", "support cases on one product cross a line");

// APQC PCF 8.0, element 17472, name: "Establish quality requirements"
// APQC PCF 8.0, element 17472, definition: "Determining essential activities, processes, and attributes for securing enterprise quality. Outline critical characteristics for quality. Outline activities encouraging the preservation of quality. Create quality controls. Confirm capabilities in accordance with quality requirements. Finalize the plan for quality maintenance."
// Ours, printed from the slots below, name: "Set each requirement of good quality in a product or a process"
// Ours, printed from the slots below, definition: "Set each requirement of good quality in a product or a process, so that whoever makes good quality in a product or a process, and whoever checks it, mean the same thing by done. What must hold is stated by the quality plan record. Where it comes from is stated by the requirement record, the obligation record and the support case record. What must meet it is stated by the product record and the process record. By when it must hold is stated by the requirement record. That it holds is shown by the quality plan record. It is changed or dropped only by the decision rights record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the requirement, product, support case, bug, obligation and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan and metric records. It raises a product requirement request."
export const e13_3_1: Element = {
  id: "13.3.1", level: 3, parent: E13_3,
  pcf_id: 17472,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: QualityPlan, words: "good quality in a product or a process" }, {
    must_hold: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: Obligation }, { record: SupportCase }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityPlan, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProductRequirementRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Process, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Values, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcessPublished },
    { kind: "event", ref: RequirementAccepted },
    { kind: "event", ref: SupportCasesCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E4_3_1,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 17473, name: "Define critical-to-quality characteristics"
// APQC PCF 8.0, element 17473, definition: "Outlining characteristics crucial for managing enterprise quality. Translate broad customer needs into specific, actionable, measurable performance requirements. Define the key measurable characteristics of key products and processes."
// Ours, printed from the slots below, name: "Define each requirement of the features customers care about most"
// Ours, printed from the slots below, definition: "Define each requirement of the features customers care about most, so that whoever makes the features customers care about most, and whoever checks it, mean the same thing by done. What must hold is stated by the quality plan record. Where it comes from is stated by the requirement record, the support case record and the obligation record. What must meet it is stated by the product record and the process record. By when it must hold is stated by the requirement record. That it holds is shown by the quality plan record. It is changed or dropped only by the decision rights record and a product requirement request that activity 13.3.1.1 raises. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the requirement, product, support case, obligation and process records. It is held to the values record. The capabilities agent performs it. It writes the quality plan record. It raises a product requirement request."
export const e13_3_1_1: Element = {
  id: "13.3.1.1", level: 4, parent: E13_3_1,
  pcf_id: 17473,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: QualityPlan, words: "the features customers care about most" }, {
    must_hold: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: SupportCase }, { record: Obligation }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    changed_by: proposed([{ record: DecisionRights }, { request: ProductRequirementRequest, raised_by: E13_3_1_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityPlan, type: "stored", place: "inside" },
    { record: ProductRequirementRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E13_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17474, name: "Define preventive quality activities"
// APQC PCF 8.0, element 17474, definition: "Identifying gaps in customer requirements and determining whether the gap will be mitigated through preventive Quality activities or deemed as acceptable risk. The goal of any preventive quality activities is to create provisions to prevent, control, or reduce the risk of not meeting the CtQCs. In addition, any standard methodology that will be used to design or conduct preventive Quality activities are defined and documented."
// Ours, printed from the slots below, name: "Prevent each risk to good quality"
// Ours, printed from the slots below, definition: "Prevent each risk to good quality, so that what could harm good quality is answered before it happens. What could happen is stated by the quality plan record. What would cause it is stated by the support case record and the bug record. Its likelihood is stated by nothing, because no record says how likely it is that a quality requirement will be missed. What it would do is stated by the support case record and the bug record. What is done about it is stated by the quality plan record. Who answers for it is stated by the quality plan record. When it is looked at again is stated by nothing, because no record says when the ways to prevent poor quality are looked at again. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan, requirement, support case and bug records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_1_2: Element = {
  id: "13.3.1.2", level: 4, parent: E13_3_1,
  pcf_id: 17474,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("prevent", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: QualityPlan, words: "good quality" }, {
    event: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "no record says how likely it is that a quality requirement will be missed" }, TEMPLATE_DRAFT),
    effect: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    answer: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the ways to prevent poor quality are looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create provisions to prevent , control , or reduce the risk of not meeting the CtQCs", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17475, name: "Develop quality controls"
// APQC PCF 8.0, element 17475, definition: "Developing controls for managing the quality of enterprise. Define the process steps for quality controls and the sampling plan. Identify the tools and methods to measure quality. Define the competencies required."
// Ours, printed from the slots below, name: "Develop the controls on the quality of a product or a process"
// Ours, printed from the slots below, definition: "Develop the controls on the quality of a product or a process, so that a mistake or a fraud in the quality of a product or a process is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the quality plan record. It is performed by the quality plan record. When it runs is stated by the quality plan record. That it ran is shown by quality evaluation, which task 13.3.2.1.1 computes. What follows when it fails is stated by the disposition of a test result decision and the postmortem record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan, process, requirement and obligation records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan and metric records."
export const e13_3_1_3: Element = {
  id: "13.3.1.3", level: 4, parent: E13_3_1,
  pcf_id: 17475,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ControlTemplate, { of: QualityPlan, words: "the quality of a product or a process" }, {
    risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    failed: proposed([{ decision: DispositionDecision }, { record: Postmortem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityPlan, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17476, name: "Define process steps for controls (or integration points)"
// APQC PCF 8.0, element 17476, definition: "Establishing the steps for developing quality controls. Conduct Alpha testing. Have the product team conduct rework. Send the product/service for Beta testing, and carry on rework as needed."
// Ours, printed from the slots below, name: "Define the process for each quality check"
// Ours, printed from the slots below, definition: "Define the process for each quality check, so that each quality check comes out the same way each time, whoever does the work. What starts it is stated by the quality plan record. What it takes in is stated by the process record and the quality plan record. The steps are stated by the quality plan record. The rules it is held to are stated by the quality plan record. What comes out is stated by quality evaluation, which task 13.3.2.1.1 computes. Whether it goes right is seen from eqms assessment, which activity 13.3.4.5 computes. Who answers for it is stated by the quality plan record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_1_3_1: Element = {
  id: "13.3.1.3.1", level: 5, parent: E13_3_1_3,
  pcf_id: 17476,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: QualityPlan, words: "each quality check" }, {
    start: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Process }, { record: QualityPlan }], TEMPLATE_DRAFT),
    steps: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    result: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17477, name: "Define sampling plan"
// APQC PCF 8.0, element 17477, definition: "Establishing a detailed summary including measures, on which material, in what manner, and by whom. Identify the parameters to be measured, the range of possible values, and the required resolution. Provide a sampling scheme that details how and when samples will be taken. Select sample sizes. Assign roles and responsibilities."
// Ours, printed from the slots below, name: "Set the design of the sample that a quality check tests"
// Ours, printed from the slots below, definition: "Set the design of the sample that a quality check tests, so that whoever makes the sample that a quality check tests knows what to make, and it does what it is for once made. What it must do is stated by the quality plan record. Its parts, and how they fit, are stated by the quality plan record. How it behaves in use is stated by the quality plan record. What it must stay within is stated by the quality plan record. Why this was chosen is stated by nothing, because no record says why this sample was chosen and not a larger or smaller one. That it works is shown by quality evaluation, which task 13.3.2.2.1 computes. It is approved only by the decision rights record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_1_3_2: Element = {
  id: "13.3.1.3.2", level: 5, parent: E13_3_1_3,
  pcf_id: 17477,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: QualityPlan, words: "the sample that a quality check tests" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    made_of: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this sample was chosen and not a larger or smaller one" }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17478, name: "Identify measurement methods"
// APQC PCF 8.0, element 17478, definition: "Using tools to measure quality. Use tools such as quality improvement oversight system tool, performance measurement tools, consumer information models/guides, and validation tools to effectively determine the quality levels."
// Ours, printed from the slots below, name: "Choose each metric of the quality a customer counts on"
// Ours, printed from the slots below, definition: "Choose each metric of the quality a customer counts on, so that how the quality a customer counts on is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record and the quality plan record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan and requirement records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the metric and quality plan records."
export const e13_3_1_3_3: Element = {
  id: "13.3.1.3.3", level: 5, parent: E13_3_1_3,
  pcf_id: 17478,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: QualityPlan, words: "the quality a customer counts on" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Metric }, { record: QualityPlan }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Metric, type: "stored", place: "inside" },
    { record: QualityPlan, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17479, name: "Define required competencies"
// APQC PCF 8.0, element 17479, definition: "Defining the competencies required for developing quality controls. Define the required competencies including compliance management, audit management, and document control and document management."
// Ours, printed from the slots below, name: "Define each competence of the people who check quality"
// Ours, printed from the slots below, definition: "Define each competence of the people who check quality, so that the business knows what the people who check quality can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the quality plan record. It has been shown by the skill record and the training record. What keeps others from copying it is stated by nothing, because checking quality is needed in every business and is not meant to set this one apart. It rests on the quality plan record, the people record and the training record. It is kept up by the training plan record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan and process records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_1_3_4: Element = {
  id: "13.3.1.3.4", level: 5, parent: E13_3_1_3,
  pcf_id: 17479,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: QualityPlan, words: "the people who check quality" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Skill }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "checking quality is needed in every business and is not meant to set this one apart" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: QualityPlan }, { record: People }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17480, name: "Prove capability to assess compliance with requirements"
// APQC PCF 8.0, element 17480, definition: "Demonstrating the ability and capability to confirm and fulfill the quality requirements in front of customers, managers, employees, board members, associations, regulatory bodies, and creditors. Leverage tools and techniques such as process behavior or control charts, statistical process control, measurement system analysis, gage calibration management, and process capability analysis."
// Ours, printed from the slots below, name: "Prove the capability for telling whether a quality requirement is met"
// Ours, printed from the slots below, definition: "Prove the capability for telling whether a quality requirement is met, so that the business can do what telling whether a quality requirement is met asks of it when it is needed. What it lets the business do is stated by the quality plan record. How well it can do it today is stated by the quality plan record. How well it needs to is stated by the requirement record and the obligation record. It rests on the metric record, the skill record and the quality plan record. What the shortfall costs is stated by nothing, because no record says what it costs when a requirement cannot be checked. Who answers for it is stated by the quality plan record. It starts when the metric record is written. It reads the quality plan, metric, requirement and obligation records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan record."
export const e13_3_1_4: Element = {
  id: "13.3.1.4", level: 4, parent: E13_3_1,
  pcf_id: 17480,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("prove", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: QualityPlan, words: "telling whether a quality requirement is met" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    level: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Requirement }, { record: Obligation }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Metric }, { record: Skill }, { record: QualityPlan }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when a requirement cannot be checked" }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: Metric, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17481, name: "Finalize quality plan"
// APQC PCF 8.0, element 17481, definition: "Establishing how the critical-to-quality characteristics will be achieved, controlled, ensured, and managed throughout the lifecycle of a product/service. Address quality requirements and critical-to-quality characteristics. Conduct a preventive quality assessment. Describe how to verify the product/service, verification criteria, and response to nonconformance. Keep records to demonstrate conformity."
// Ours, printed from the slots below, name: "Finish the plan for the quality of a product over its whole life"
// Ours, printed from the slots below, definition: "Finish the plan for the quality of a product over its whole life, so that those who work on the quality of a product over its whole life reach one result by a date, and each knows their part. The result it is meant to reach is stated by the quality plan record. The work that gets there is stated by the quality plan record. Who does each part is stated by the quality plan record. By when each part is done is stated by the quality plan record. The money and hours it may use are stated by nothing, because no record sets money or hours aside for quality work. What it takes for granted is stated by nothing, because no record says what the quality plan takes for granted. Whether it is on course is seen from quality evaluation, which task 13.3.2.1.1 computes and eqms assessment, which activity 13.3.4.5 computes. It is approved only by the decision rights record. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the quality plan record. It is held to the values and decision rights records. The founder performs it. It writes the quality plan record."
export const e13_3_1_5: Element = {
  id: "13.3.1.5", level: 4, parent: E13_3_1,
  pcf_id: 17481,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("finish", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: QualityPlan, words: "the quality of a product over its whole life" }, {
    result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money or hours aside for quality work" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the quality plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, { computed: EqmsAssessmentComputation, from: E13_3_4_5 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: QualityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Values, source: E13_3_1 },
    { ref: DecisionRights, source: E13_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to demonstrate conformity", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
