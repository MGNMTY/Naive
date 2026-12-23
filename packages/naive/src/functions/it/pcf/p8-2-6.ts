// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_2, E8_2_5_4, E8_2_6, E8_2_6_1, E8_2_6_2, E8_2_6_3 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CommunicationTemplate, MetricTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItPortfolioValueComputation = owed("it-portfolio-value", "computation", "a computation with no module yet");
const ItSpendComputation = owed("it-spend", "computation", "a computation with no module yet");
const ItValueCriteriaDecision = owed("it-value-criteria", "decision", "a decision kind with no module yet", "IT value criteria");
const PortfolioAdjustmentDecision = owed("portfolio-adjustment", "decision", "a decision kind with no module yet", "portfolio adjustment");
const ItPortfolioValue = owed("it-portfolio-value", "record-type", "a derived record type with no module yet");
const ItSpend = owed("it-spend", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const ProjectClosed = owed("project-closed", "trigger", "an event with no module yet", "a project closes");

// APQC PCF 8.0, element 20693, name: "Manage IT value portfolio"
// APQC PCF 8.0, element 20693, definition: "Creating and establishing the value portfolio. Defining, analyzing, and examining the value of projects, investments, and activities of the IT function."
// Ours, printed from the slots below, name: "Review the performance of the money put into IT"
// Ours, printed from the slots below, definition: "Review the performance of the money put into IT, so that where the money put into IT falls short is seen while there is still time to act. What was expected is stated by the IT value criteria decision and the project record. What happened is stated by it spend, which activity 8.2.5.4 computes and the project record. How far apart the two are is it portfolio value, which activity 8.2.6.2 computes. Why they differ is stated by nothing, because no record says why a project brought less than it promised. What is done about it is stated by the portfolio adjustment decision. It starts when a period ends or a project closes. It reads the project, it spend, budget, goal and service records. The IT agent performs it. It records the portfolio adjustment decision. It computes it portfolio value."
export const e8_2_6: Element = {
  id: "8.2.6", level: 3, parent: E8_2,
  pcf_id: 20693,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Project, words: "the money put into IT" }, {
    expected: proposed([{ decision: ItValueCriteriaDecision }, { record: Project }], TEMPLATE_DRAFT),
    happened: proposed([{ computed: ItSpendComputation, from: E8_2_5_4 }, { record: Project }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a project brought less than it promised" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation },
    { record: PortfolioAdjustmentDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ProjectClosed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20694, name: "Assess performance against IT service and project value criteria"
// APQC PCF 8.0, element 20694, definition: "Process of evaluating performance to collect and analyze IT services and projects. Ensure expected IT service and project value based on established criteria."
// Ours, printed from the slots below, name: "Make the assessment of the worth of each IT service and project beside what was expected of it"
// Ours, printed from the slots below, definition: "Make the assessment of the worth of each IT service and project beside what was expected of it, so that whether the worth of each IT service and project beside what was expected of it is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record and the project record. It is held against the IT value criteria decision and the goal record. The evidence is stated by the project record and the service record. What was found is stated by it portfolio value, which activity 8.2.6.1 computes. Who judges is stated by nothing, because code works out the result from the criteria. What is done about it is stated by the portfolio adjustment decision. It starts when a period ends or a project closes. It reads the project, service and goal records. The IT agent performs it. It computes it portfolio value."
export const e8_2_6_1: Element = {
  id: "8.2.6.1", level: 4, parent: E8_2_6,
  pcf_id: 20694,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the worth of each IT service and project beside what was expected of it" }, {
    of: proposed([{ record: Service }, { record: Project }], TEMPLATE_DRAFT),
    against: proposed([{ decision: ItValueCriteriaDecision }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Service }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the result from the criteria" }, TEMPLATE_DRAFT),
    next: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20695, name: "Quantify value of IT service and project portfolio investments"
// APQC PCF 8.0, element 20695, definition: "Evaluate the value of the investments, projects, and activities of IT function by assigning it a quantifiable value with a profitable return to business operations."
// Ours, printed from the slots below, name: "Work out each metric of the return on each IT service and project"
// Ours, printed from the slots below, definition: "Work out each metric of the return on each IT service and project, so that how the return on each IT service and project is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the project record. It is worked out by the metric record. The latest reading is it portfolio value, which activity 8.2.6.2 computes. Later readings are compared with nothing, because no reading is marked as the one later readings are compared with. The target, and the bands around it, are stated by the IT value criteria decision and the project record. Who answers for it is stated by the project record. It starts when a period ends or a project closes. It reads the project, service and it spend records. The IT agent performs it. It computes it portfolio value."
export const e8_2_6_2: Element = {
  id: "8.2.6.2", level: 4, parent: E8_2_6,
  pcf_id: 20695,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Project, words: "the return on each IT service and project" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Project }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no reading is marked as the one later readings are compared with" }, TEMPLATE_DRAFT),
    target: proposed([{ decision: ItValueCriteriaDecision }, { record: Project }], TEMPLATE_DRAFT),
    owner: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItSpend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20696, name: "Communicate business technology value contribution"
// APQC PCF 8.0, element 20696, definition: "Conveying the value addition through adopting technology targeting towards integrated profitable business operations."
// Ours, printed from the slots below, name: "Send the communication about the value technology brings the business"
// Ours, printed from the slots below, definition: "Send the communication about the value technology brings the business, so that the people the value technology brings the business matters to know what they need to know, in time to use it. Whom it is for is stated by the people record. What it says is stated by it portfolio value, which activity 8.2.6.3 computes. In whose name it is sent is stated by nothing, because no record says in whose name the message goes out. Where and when it reaches them is stated by nothing, because no record says where or when the message is sent. What it changed is seen from the portfolio adjustment decision. It goes out only once approved by the decision rights record. It starts when a period ends or a project closes. It reads the it portfolio value and goal records. The IT agent performs it. It computes it portfolio value."
export const e8_2_6_3: Element = {
  id: "8.2.6.3", level: 4, parent: E8_2_6,
  pcf_id: 20696,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Project, words: "the value technology brings the business" }, {
    audience: proposed({ record: People }, TEMPLATE_DRAFT),
    message: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_3 }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the message goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where or when the message is sent" }, TEMPLATE_DRAFT),
    effect: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPortfolioValue, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("adopting technology targeting towards integrated profitable business operations", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20697, name: "Determine and implement IT portfolio adjustments"
// APQC PCF 8.0, element 20697, definition: "Determining and implementing IT investments, projects, and activities based on trending technological advancements in the existing environment in order to achieve overall business objectives."
// Ours, printed from the slots below, name: "Make each change to the set of IT projects the business pays for"
// Ours, printed from the slots below, definition: "Make each change to the set of IT projects the business pays for, so that the set of IT projects the business pays for is altered on purpose, and what depended on the old way still works. What is altered is stated by the portfolio adjustment decision. Why it is made is stated by the portfolio adjustment decision and it portfolio value, which activity 8.2.6.2 computes. Whom and what it touches is stated by the project record and the budget record. What could go wrong is stated by the portfolio adjustment decision. How it is undone is stated by the portfolio adjustment decision. It is approved only by the decision rights record. That it took hold is shown by the project record. It starts when the it portfolio value record is written. It reads the it portfolio value, project and budget records. The founder performs it. It records the portfolio adjustment decision."
export const e8_2_6_4: Element = {
  id: "8.2.6.4", level: 4, parent: E8_2_6,
  pcf_id: 20697,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: PortfolioAdjustmentDecision, words: "the set of IT projects the business pays for" }, {
    from_to: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    reason: proposed([{ decision: PortfolioAdjustmentDecision }, { computed: ItPortfolioValueComputation, from: E8_2_6_2 }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    risk: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    back: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PortfolioAdjustmentDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPortfolioValue, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
