// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3, E1_3_1, E1_3_2, E1_3_4, E1_3_6, E1_3_7 } from "./handles.ts";
import { E13_2_3 } from "../../capabilities/pcf/handles.ts";
import { E9_4_1 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, FeedbackTemplate, IdeaTemplate, ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerExperienceRoadmapChanged = owed("customer-experience-roadmap-changed", "trigger", "an event with no module yet", "the customer experience roadmap changes");
const ObjectivesAccepted = owed("objectives-accepted", "trigger", "an event with no module yet", "the objectives are accepted");

// APQC PCF 8.0, element 10057, name: "Develop strategic initiatives"
// APQC PCF 8.0, element 10057, definition: "Developing strategic projects that help fulfill long-term goals. Develop time-bound projects that are discretionary in nature and lie beyond the scope of the organization's routine operations."
// Ours, printed from the slots below, name: "Propose each idea for a strategic project"
// Ours, printed from the slots below, definition: "Propose each idea for a strategic project, so that a good idea for a strategic project is not lost, and a weak one is dropped early. The thing itself is stated by the strategic initiative record. Who had it is stated by nothing, because no record says who first proposed a project. The need it would meet is stated by the goal record and the customer experience strategy record. What it could be worth is stated by the strategic initiative record. The cheapest way to find out is stated by the validation plan record. Whether it is taken up, kept or dropped is stated by the strategic initiative record. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the goal, customer experience strategy, long term strategy, money summary and validation plan records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_1: Element = {
  id: "1.3.1", level: 3, parent: E1_3,
  pcf_id: 10057,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: StrategicInitiative, words: "a strategic project" }, {
    what: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who first proposed a project" }, TEMPLATE_DRAFT),
    need: proposed([{ record: Goal }, { record: CustomerExperienceStrategy }], TEMPLATE_DRAFT),
    worth: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    test: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    fate: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ValidationPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObjectivesAccepted },
    { kind: "event", ref: CustomerExperienceRoadmapChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_2,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E1_3_4,"kind":"input"},{"to":E1_3_6,"kind":"input"},{"to":E9_4_1,"kind":"input"},{"to":E13_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19975, name: "Identify strategic priorities"
// APQC PCF 8.0, element 19975, definition: "Creating a statement of the organization's direction to guide decision making around the allocation of resources. Provide a focus on the organization's overarching goals to ensure coherent and considered action. Strategic objectives are ranked by their importance in achieving the strategic goals. All subsequent operational or tactical planning and resource allocation is based on strategic priorities"
// Ours, printed from the slots below, name: "Prepare the decision about which goals come first"
// Ours, printed from the slots below, definition: "Prepare the decision about which goals come first, so that the choice about which goals come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the goal record. What could be chosen is stated by the goal record. The options are judged by the long term strategy record. What is known about each option is stated by the goal record. Who may decide is stated by the decision rights record. What follows from it is stated by the strategic initiative record. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the goal and long term strategy records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_1_1: Element = {
  id: "1.3.1.1", level: 4, parent: E1_3_1,
  pcf_id: 19975,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Goal, words: "which goals come first" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    options: proposed({ record: Goal }, TEMPLATE_DRAFT),
    criteria: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Goal }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure coherent", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19976, name: "Develop strategic initiatives based on business/customer value"
// APQC PCF 8.0, element 19976, definition: "Creating a statement of the organization's direction based on what is considered \"value\" to the customer or business."
// Ours, printed from the slots below, name: "Draft the project for meeting a goal that comes first"
// Ours, printed from the slots below, definition: "Draft the project for meeting a goal that comes first, so that meeting a goal that comes first is finished once, on time, for what was agreed. What it makes is stated by the strategic initiative record. What is in it and out of it is stated by nothing, because a strategic project does not say what it leaves out. When it starts and ends is stated by the strategic initiative record. The money and hours it may use are stated by the strategic initiative record. Who works on it is stated by the strategic initiative record. What could stop it is stated by the validation plan record. The result is accepted only by the decision rights record. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the goal, customer experience strategy, long term strategy, money summary and validation plan records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_1_2: Element = {
  id: "1.3.1.2", level: 4, parent: E1_3_1,
  pcf_id: 19976,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: StrategicInitiative, words: "meeting a goal that comes first" }, {
    result: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    scope: proposed({ none: "a strategic project does not say what it leaves out" }, TEMPLATE_DRAFT),
    dates: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    cost: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    people: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    risks: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ValidationPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19977, name: "Review with stakeholders"
// APQC PCF 8.0, element 19977, definition: "Developing a process for stakeholder dialog that is integrated into the assessment of business strategies. Report on the evaluation of the business objectives, strategies, subject, or past events."
// Ours, printed from the slots below, name: "Gather the feedback on the proposed strategic projects"
// Ours, printed from the slots below, definition: "Gather the feedback on the proposed strategic projects, so that what people think of the proposed strategic projects changes what the business does next. Who gave it is stated by the stakeholder profile record. What it is about is stated by the strategic initiative record. What they said is stated by the strategic initiative record. What it adds up to is stated by the strategic initiative record. What was done with it is stated by nothing, because no record says whether the people asked were told what was done with their words. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the strategic initiative and goal records. The founder performs it. It writes the strategic initiative record."
export const e1_3_1_3: Element = {
  id: "1.3.1.3", level: 4, parent: E1_3_1,
  pcf_id: 19977,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: StrategicInitiative, words: "the proposed strategic projects" }, {
    from: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    about: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    says: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    means: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says whether the people asked were told what was done with their words" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
