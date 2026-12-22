// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_7, E7_7_1, E7_7_7, E7_7_7_1, E7_7_7_2, E7_7_7_3, E7_7_7_4, E7_7_7_5, E7_7_8_1, E7_7_8_2 } from "./handles.ts";
import { E13_7_3, E13_8_2, E13_8_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_1_3, E1_1_5, E1_2_5, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, DesignTemplate, InformationTemplate, RequirementTemplate, ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { ActivitySummary } from "../../../records/types/activity-summary.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const WorkforceAnalysisComputation = owed("workforce-analysis", "computation", "a computation with no module yet");
const WorkforceInsightsComputation = owed("workforce-insights", "computation", "a computation with no module yet");
const WorkforceAnalysis = owed("workforce-analysis", "record-type", "a derived record type with no module yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const WorkforceQuestionAsked = owed("workforce-question-asked", "trigger", "a request with no module yet", "a person asks a question the reports cannot answer");

// APQC PCF 8.0, element 21441, name: "Develop workforce analytics"
// APQC PCF 8.0, element 21441, definition: "Understand, develop, and gather workforce data in support of stakeholder requirements."
// Ours, printed from the slots below, name: "Develop the design of an analysis of the workforce"
// Ours, printed from the slots below, definition: "Develop the design of an analysis of the workforce, so that whoever makes an analysis of the workforce knows what to make, and it does what it is for once made. What it must do is stated by workforce analysis, which activity 7.7.7.1 computes. Its parts, and how they fit, are stated by workforce analysis, which activity 7.7.7.3 computes and workforce analysis, which activity 7.7.7.4 computes. How it behaves in use is stated by workforce insights, which activity 7.7.8.2 computes. What it must stay within is stated by nothing, because no record sets the limits of an analysis of the workforce. Why this was chosen is stated by workforce analysis, which activity 7.7.7.2 computes. That it works is shown by workforce insights, which activity 7.7.8.1 computes. It is approved by nothing, because no record says who accepts the design of an analysis. It starts when a person asks a question the reports cannot answer. It reads the people, goal, activity summary and timesheet records. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7: Element = {
  id: "7.7.7", level: 3, parent: E7_7,
  pcf_id: 21441,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: WorkforceAnalysisComputation, words: "an analysis of the workforce" }, {
    does: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    made_of: proposed([{ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, { computed: WorkforceAnalysisComputation, from: E7_7_7_4 }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    limits: proposed({ none: "no record sets the limits of an analysis of the workforce" }, TEMPLATE_DRAFT),
    why: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no record says who accepts the design of an analysis" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: WorkforceQuestionAsked }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_1_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E5_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 21442, name: "Determine stakeholder requirements"
// APQC PCF 8.0, element 21442, definition: "Collect and manage requirements from various enterprise stakeholders about workforce analytics."
// Ours, printed from the slots below, name: "Gather each requirement of an analysis of the workforce"
// Ours, printed from the slots below, definition: "Gather each requirement of an analysis of the workforce, so that whoever makes an analysis of the workforce, and whoever checks it, mean the same thing by done. What must hold is stated by workforce analysis, which activity 7.7.7.1 computes. Where it comes from is stated by the goal record. What must meet it is stated by workforce analysis, which activity 7.7.7.3 computes. By when it must hold is stated by nothing, because no record says by when an analysis must be ready. That it holds is shown by workforce insights, which activity 7.7.8.2 computes. It is changed or dropped by nothing, because no record says who may drop a requirement of an analysis. It starts when a person asks a question the reports cannot answer. It reads the goal record. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_1: Element = {
  id: "7.7.7.1", level: 4, parent: E7_7_7,
  pcf_id: 21442,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: WorkforceAnalysisComputation, words: "an analysis of the workforce" }, {
    must_hold: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Goal }, TEMPLATE_DRAFT),
    met_by: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when an analysis must be ready" }, TEMPLATE_DRAFT),
    check: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_2 }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may drop a requirement of an analysis" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Goal, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21443, name: "Identify research questions"
// APQC PCF 8.0, element 21443, definition: "Summarize stakeholder requirements into discrete research questions in support of workforce analytics."
// Ours, printed from the slots below, name: "Make the decision about which questions to ask about the workforce"
// Ours, printed from the slots below, definition: "Make the decision about which questions to ask about the workforce, so that the choice about which questions to ask about the workforce is made once, by the one who may make it, for reasons that can be read later. The question is stated by workforce analysis, which activity 7.7.7.1 computes. What could be chosen is stated by workforce analysis, which activity 7.7.7.2 computes. The options are judged by the goal record. What is known about each option is stated by nothing, because no record says what is already known about each question. Who may decide is stated by nothing, because no record says who may choose the questions. What follows from it is stated by workforce analysis, which activity 7.7.7.3 computes. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis and goal records. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_2: Element = {
  id: "7.7.7.2", level: 4, parent: E7_7_7,
  pcf_id: 21443,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: WorkforceAnalysisComputation, words: "which questions to ask about the workforce" }, {
    question: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    options: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record says what is already known about each question" }, TEMPLATE_DRAFT),
    decider: proposed({ none: "no record says who may choose the questions" }, TEMPLATE_DRAFT),
    consequences: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21444, name: "Select workforce analysis methodology"
// APQC PCF 8.0, element 21444, definition: "Consider stakeholder requirements, research questions, and organizations standards around research to select appropriate research methodology in support of workforce analytics."
// Ours, printed from the slots below, name: "Make the decision about how to study the workforce"
// Ours, printed from the slots below, definition: "Make the decision about how to study the workforce, so that the choice about how to study the workforce is made once, by the one who may make it, for reasons that can be read later. The question is stated by workforce analysis, which activity 7.7.7.2 computes. What could be chosen is stated by workforce analysis, which activity 7.7.7.3 computes. The options are judged by workforce analysis, which activity 7.7.7.1 computes. What is known about each option is stated by nothing, because no record says how well each method has worked before. Who may decide is stated by nothing, because no record says who may choose the method. What follows from it is stated by workforce analysis, which activity 7.7.7.4 computes. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis record. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_3: Element = {
  id: "7.7.7.3", level: 4, parent: E7_7_7,
  pcf_id: 21444,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: WorkforceAnalysisComputation, words: "how to study the workforce" }, {
    question: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    options: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_1 }, TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record says how well each method has worked before" }, TEMPLATE_DRAFT),
    decider: proposed({ none: "no record says who may choose the method" }, TEMPLATE_DRAFT),
    consequences: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceAnalysis, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to select appropriate research methodology in support of workforce analytics", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21445, name: "Identify workforce data sources"
// APQC PCF 8.0, element 21445, definition: "Identify appropriate data sources for workforce analytics data while considering organizational standards for data sources."
// Ours, printed from the slots below, name: "Find the resources for a study of the workforce"
// Ours, printed from the slots below, definition: "Find the resources for a study of the workforce, so that the work of a study of the workforce is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by workforce analysis, which activity 7.7.7.3 computes. What is there is stated by workforce analysis, which activity 7.7.7.4 computes. When it is needed is stated by nothing, because no record says when the data for a study is needed. Where it comes from is stated by workforce analysis, which activity 7.7.7.4 computes. What it costs is stated by nothing, because no record says what the data for a study costs. What happens when there is not enough is stated by nothing, because no record says what happens when the data for a study is missing. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis record. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_4: Element = {
  id: "7.7.7.4", level: 4, parent: E7_7_7,
  pcf_id: 21445,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: WorkforceAnalysisComputation, words: "a study of the workforce" }, {
    what: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_3 }, TEMPLATE_DRAFT),
    have: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_4 }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when the data for a study is needed" }, TEMPLATE_DRAFT),
    from: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_4 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the data for a study costs" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when the data for a study is missing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceAnalysis, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21446, name: "Gather workforce data"
// APQC PCF 8.0, element 21446, definition: "Collect and procure, as needed, workforce data from internal and external data sources in support of workforce analytics."
// Ours, printed from the slots below, name: "Gather the information about the workforce for one study"
// Ours, printed from the slots below, definition: "Gather the information about the workforce for one study, so that anyone who may see it can rely on what is on record about the workforce for one study. What it says is stated by workforce analysis, which activity 7.7.7.5 computes. Where it comes from is stated by the people record and the timesheet record. What it is used for is stated by workforce analysis, which activity 7.7.7.2 computes. That it is right is shown by workforce insights, which activity 7.7.8.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long the data for a study is kept. It starts when a person asks a question the reports cannot answer. It reads the workforce analysis, people, activity summary and timesheet records. The human capital agent performs it. It computes workforce analysis."
export const e7_7_7_5: Element = {
  id: "7.7.7.5", level: 4, parent: E7_7_7,
  pcf_id: 21446,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: WorkforceAnalysisComputation, words: "the workforce for one study" }, {
    holds: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_5 }, TEMPLATE_DRAFT),
    source: proposed([{ record: People }, { record: Timesheet }], TEMPLATE_DRAFT),
    used_for: proposed({ computed: WorkforceAnalysisComputation, from: E7_7_7_2 }, TEMPLATE_DRAFT),
    correct: proposed({ computed: WorkforceInsightsComputation, from: E7_7_8_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the data for a study is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceAnalysis, type: "computed", place: "inside", by: WorkforceAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: Timesheet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
