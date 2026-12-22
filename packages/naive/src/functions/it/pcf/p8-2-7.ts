// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2, E8_2_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, IdeaTemplate, PolicyTemplate, ProgramTemplate, ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Signal } from "../../../records/types/signal.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PromoteConceptDecision = owed("promote-concept", "decision", "a decision kind with no module yet", "promote concept");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const TechnologyConceptNamed = owed("technology-concept-named", "trigger", "an event with no module yet", "the strategic intelligence on technology names a concept");
const TechnologyResearchReviewDue = owed("technology-research-review-due", "trigger", "a schedule with no module yet", "a technology research review falls due");

// APQC PCF 8.0, element 20699, name: "Define and manage technology innovation"
// APQC PCF 8.0, element 20699, definition: "Outline and manage the innovation of technology within the organization. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Research and understand emerging future technological concepts and capabilities. Plan for IT innovation investments. Plan and execute viable innovation projects."
// Ours, printed from the slots below, name: "Run the program for trying out new technology"
// Ours, printed from the slots below, definition: "Run the program for trying out new technology, so that the separate work on trying out new technology adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the project record and the bet record. Who takes part is stated by the project record. The rules it runs by are stated by the promote concept decision. The money it may use is stated by the project record and the budget record. Whether the benefit comes is seen from the promote concept decision. It is changed or ended only by the decision rights record. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the goal, bet, project and industry anatomy records. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7: Element = {
  id: "8.2.7", level: 3, parent: E8_2,
  pcf_id: 20699,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: PromoteConceptDecision, words: "trying out new technology" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed([{ record: Project }, { record: Bet }], TEMPLATE_DRAFT),
    members: proposed({ record: Project }, TEMPLATE_DRAFT),
    rules: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Project, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyConceptNamed },
    { kind: "schedule", ref: TechnologyResearchReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20700, name: "Establish selection criteria for research initiatives"
// APQC PCF 8.0, element 20700, definition: "Establishing the standard for selecting IT research initiatives to align with organizational criteria for implementing future technologies."
// Ours, printed from the slots below, name: "Set the policy on choosing which new technology to try"
// Ours, printed from the slots below, definition: "Set the policy on choosing which new technology to try, so that every case of choosing which new technology to try is decided the same way, without asking each time. The rules are stated by the promote concept decision. Whom and what they bind is stated by the project record and the bet record. The figures it fixes are stated by the promote concept decision. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from the project record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record gives a date to read the criteria again. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the goal record. It is held to the decision rights record. The founder performs it. It records the promote concept decision."
export const e8_2_7_1: Element = {
  id: "8.2.7.1", level: 4, parent: E8_2_7,
  pcf_id: 20700,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PromoteConceptDecision, words: "choosing which new technology to try" }, {
    rules: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    binds: proposed([{ record: Project }, { record: Bet }], TEMPLATE_DRAFT),
    limits: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record gives a date to read the criteria again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Goal, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to align with organizational criteria for implementing future technologies", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20701, name: "Analyze emerging technology concepts"
// APQC PCF 8.0, element 20701, definition: "Assessing new and future technologies relevant to the organization's vision of its IT capabilities."
// Ours, printed from the slots below, name: "Make the assessment of each new technology that may matter to the business"
// Ours, printed from the slots below, definition: "Make the assessment of each new technology that may matter to the business, so that whether each new technology that may matter to the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the signal record and the technology assessment record. It is held against the goal record and the promote concept decision. The evidence is stated by the industry anatomy record and the signal record. What was found is stated by the promote concept decision. Who judges is stated by the decision rights record. What is done about it is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the industry anatomy record. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_2: Element = {
  id: "8.2.7.2", level: 4, parent: E8_2_7,
  pcf_id: 20701,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TechnologyAssessment, words: "each new technology that may matter to the business" }, {
    of: proposed([{ record: Signal }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { decision: PromoteConceptDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: IndustryAnatomy }, { record: Signal }], TEMPLATE_DRAFT),
    found: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: IndustryAnatomy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20702, name: "Identify technology concepts and capabilities"
// APQC PCF 8.0, element 20702, definition: "Identification of conceptual elements that define the benefits of technology to business."
// Ours, printed from the slots below, name: "Find each idea for using a new technology in the business"
// Ours, printed from the slots below, definition: "Find each idea for using a new technology in the business, so that a good idea for using a new technology in the business is not lost, and a weak one is dropped early. The thing itself is stated by the promote concept decision. Who had it is stated by the promote concept decision. The need it would meet is stated by the goal record. What it could be worth is stated by the promote concept decision. The cheapest way to find out is stated by the bet record. Whether it is taken up, kept or dropped is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the industry anatomy and goal records. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_3: Element = {
  id: "8.2.7.3", level: 4, parent: E8_2_7,
  pcf_id: 20702,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: PromoteConceptDecision, words: "using a new technology in the business" }, {
    what: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    from: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    need: proposed({ record: Goal }, TEMPLATE_DRAFT),
    worth: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    test: proposed({ record: Bet }, TEMPLATE_DRAFT),
    fate: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20703, name: "Execute IT research projects"
// APQC PCF 8.0, element 20703, definition: "Implement information technology research projects that focus on meeting the goals of the organization's IT services and capabilities."
// Ours, printed from the slots below, name: "Run the project for trying out one new technology"
// Ours, printed from the slots below, definition: "Run the project for trying out one new technology, so that trying out one new technology is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the bet record. The result is accepted only by the decision rights record. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the project and bet records. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_4: Element = {
  id: "8.2.7.4", level: 4, parent: E8_2_7,
  pcf_id: 20703,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "trying out one new technology" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Bet }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Bet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20939, name: "Evaluate IT research project outcomes"
// APQC PCF 8.0, element 20939, definition: "Assessing IT research projects based on defined outcome expectations."
// Ours, printed from the slots below, name: "Make the assessment of the result of trying out a new technology"
// Ours, printed from the slots below, definition: "Make the assessment of the result of trying out a new technology, so that whether the result of trying out a new technology is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the bet record and the project record. The evidence is stated by the bet record and the project record. What was found is stated by the bet record and the promote concept decision. Who judges is stated by the decision rights record. What is done about it is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the project and bet records. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_5: Element = {
  id: "8.2.7.5", level: 4, parent: E8_2_7,
  pcf_id: 20939,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the result of trying out a new technology" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed([{ record: Bet }, { decision: PromoteConceptDecision }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Bet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20704, name: "Identify and promote viable concepts"
// APQC PCF 8.0, element 20704, definition: "Determine project viability. Promote relevant IT innovations that meet business objectives."
// Ours, printed from the slots below, name: "Make the decision about which tried technology the business takes up"
// Ours, printed from the slots below, definition: "Make the decision about which tried technology the business takes up, so that the choice about which tried technology the business takes up is made once, by the one who may make it, for reasons that can be read later. The question is stated by the promote concept decision. What could be chosen is stated by the promote concept decision. The options are judged by the goal record and the promote concept decision. What is known about each option is stated by the bet record and the project record. Who may decide is stated by the decision rights record. What follows from it is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the goal, project and bet records. It is held to the decision rights record. The founder performs it. It records the promote concept decision."
export const e8_2_7_6: Element = {
  id: "8.2.7.6", level: 4, parent: E8_2_7,
  pcf_id: 20704,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PromoteConceptDecision, words: "which tried technology the business takes up" }, {
    question: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { decision: PromoteConceptDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: Bet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20705, name: "Develop and plan IT investment projects"
// APQC PCF 8.0, element 20705, definition: "Develop and plan long-term allocation of funds for information technology endeavors to meet business goals."
// Ours, printed from the slots below, name: "Plan the project for bringing in a technology that proved itself"
// Ours, printed from the slots below, definition: "Plan the project for bringing in a technology that proved itself, so that bringing in a technology that proved itself is finished once, on time, for what was agreed. What it makes is stated by the promote concept decision. What is in it and out of it is stated by the promote concept decision. When it starts and ends is stated by the project record. The money and hours it may use are stated by the promote concept decision and the budget record. Who works on it is stated by the project record. What could stop it is stated by the promote concept decision. The result is accepted only by the decision rights record. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the promote concept, goal and project records. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_7: Element = {
  id: "8.2.7.7", level: 4, parent: E8_2_7,
  pcf_id: 20705,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("plan", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: PromoteConceptDecision, words: "bringing in a technology that proved itself" }, {
    result: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    scope: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ decision: PromoteConceptDecision }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PromoteConceptDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
