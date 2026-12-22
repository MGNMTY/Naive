// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_2, E13_2_1 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { Governance, InvestmentPortfolio, PerformanceTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PortfolioGovernanceDecision = owed("portfolio-governance", "decision", "a decision kind with no module yet", "portfolio governance");
const PortfolioStrategyDecision = owed("portfolio-strategy", "decision", "a decision kind with no module yet", "portfolio strategy");
const ProjectActivationDecision = owed("project-activation", "decision", "a decision kind with no module yet", "project activation");
const PortfolioViewDocument = owed("portfolio-view", "document-kind", "a document kind with no module yet", "portfolio view");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InitiativeStartRequested = owed("initiative-start-requested", "trigger", "a request with no module yet", "Strategy selects a strategic initiative and asks to start it");
const PortfolioReviewDue = owed("portfolio-review-due", "trigger", "a schedule with no module yet", "the portfolio review falls due");
const ProjectProposed = owed("project-proposed", "trigger", "an event with no module yet", "a project is proposed");

// APQC PCF 8.0, element 16401, name: "Manage portfolio"
// APQC PCF 8.0, element 16401, definition: "Managing the business portfolio of the organization, including investments, holdings, products, businesses, and brands. Establish a portfolio strategy. Define portfolio governance. Monitor and control the portfolio."
// Ours, printed from the slots below, name: "Manage the portfolio of projects competing for the same money"
// Ours, printed from the slots below, definition: "Manage the portfolio of projects competing for the same money, so that money and time go to the projects competing for the same money that serve the business best, and stop going to the rest. What is in it is stated by the project record and the portfolio view record. Each is judged by the portfolio strategy decision, the goal record and the strategic initiative record. How much each one gets is stated by the project record and the budget record. How the whole is balanced is stated by the portfolio strategy decision. What leaves it, and why, is stated by the project record and the portfolio governance decision. Who decides is stated by the decision rights record and the portfolio governance decision. It starts when Strategy selects a strategic initiative and asks to start it, a project is proposed or the portfolio review falls due. It reads the project, strategic initiative, goal, budget and money summary records. It is held to the decision rights and long term strategy records. The capabilities agent performs it. It writes the project record. It records the portfolio strategy and portfolio governance decisions. It compiles portfolio view."
export const e13_2_1: Element = {
  id: "13.2.1", level: 3, parent: E13_2,
  pcf_id: 16401,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Project, words: "projects competing for the same money" }, {
    members: proposed([{ record: Project }, { record: PortfolioViewDocument }], TEMPLATE_DRAFT),
    judged_by: proposed([{ decision: PortfolioStrategyDecision }, { record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    share: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    balance: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    dropped: proposed([{ record: Project }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    settled_by: proposed([{ record: DecisionRights }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: PortfolioStrategyDecision, type: "stored", place: "inside" },
    { record: PortfolioGovernanceDecision, type: "stored", place: "inside" },
    { record: PortfolioViewDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: LongTermStrategy, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: InitiativeStartRequested },
    { kind: "event", ref: ProjectProposed },
    { kind: "schedule", ref: PortfolioReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16402, name: "Establish portfolio strategy"
// APQC PCF 8.0, element 16402, definition: "Instituting the strategy for managing business portfolio. Create a systematic plan that defines the strategy for managing investments, holdings, products, businesses, and brands."
// Ours, printed from the slots below, name: "Set the strategy for which projects the business pays for"
// Ours, printed from the slots below, definition: "Set the strategy for which projects the business pays for, so that the separate choices about which projects the business pays for pull the same way. The goal it serves is stated by the long term strategy record and the goal record. What stands in the way is stated by nothing, because no record names what keeps the business from paying for the right projects. The approach chosen is stated by the portfolio strategy decision. What it chooses not to do is stated by the portfolio strategy decision. Why it should work is stated by the strategic initiative record. Whether it works is seen from the portfolio view record. It is settled, and changed, only by the decision rights record. It starts when Strategy selects a strategic initiative and asks to start it, a project is proposed or the portfolio review falls due. It reads the strategic initiative, goal and budget records. It is held to the decision rights and long term strategy records. The founder performs it. It records the portfolio strategy decision."
export const e13_2_1_1: Element = {
  id: "13.2.1.1", level: 4, parent: E13_2_1,
  pcf_id: 16402,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: PortfolioStrategyDecision, words: "which projects the business pays for" }, {
    end: proposed([{ record: LongTermStrategy }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record names what keeps the business from paying for the right projects" }, TEMPLATE_DRAFT),
    approach: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: PortfolioStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    progress: proposed({ record: PortfolioViewDocument }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PortfolioStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_2_1 },
    { ref: LongTermStrategy, source: E13_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16403, name: "Define portfolio governance"
// APQC PCF 8.0, element 16403, definition: "Outlining the administration of business portfolio of the organization. Create and manage the rules and regulations regarding the business processes in order to identify, select, prioritize, and monitor portfolio components. Include a set of metrics to indicate the health and progress of the portfolio in the most vital area."
// Ours, printed from the slots below, name: "Define the governance of starting, paying for and stopping projects"
// Ours, printed from the slots below, definition: "Define the governance of starting, paying for and stopping projects, so that decisions about starting, paying for and stopping projects are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the portfolio governance decision and the project activation decision. Who holds each decision is stated by the decision rights record and the portfolio governance decision. Each decision is held to the portfolio strategy decision and the budget record. Whether the rules are kept is seen from the portfolio view record. A broken rule is answered by the portfolio governance decision. The governance itself changes only by the portfolio governance decision. It starts when the portfolio strategy decision is taken. It reads the portfolio strategy and budget records. It is held to the decision rights record. The founder performs it. It records the portfolio governance decision."
export const e13_2_1_2: Element = {
  id: "13.2.1.2", level: 4, parent: E13_2_1,
  pcf_id: 16403,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: PortfolioGovernanceDecision, words: "starting, paying for and stopping projects" }, {
    decisions: proposed([{ decision: PortfolioGovernanceDecision }, { decision: ProjectActivationDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    rules: proposed([{ decision: PortfolioStrategyDecision }, { record: Budget }], TEMPLATE_DRAFT),
    watching: proposed({ record: PortfolioViewDocument }, TEMPLATE_DRAFT),
    remedy: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PortfolioGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PortfolioStrategyDecision, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16404, name: "Monitor and control portfolio"
// APQC PCF 8.0, element 16404, definition: "Overseeing and administering the business portfolio of the organization. Monitor all activities related to investments, holdings, products, businesses, and brands by effectively monitoring and supervising these activities."
// Ours, printed from the slots below, name: "Watch the performance of the whole set of running projects"
// Ours, printed from the slots below, definition: "Watch the performance of the whole set of running projects, so that where the whole set of running projects falls short is seen while there is still time to act. What was expected is stated by the goal record, the strategic initiative record and the portfolio strategy decision. What happened is stated by the project record and the money summary record. How far apart the two are is the portfolio view record. Why they differ is stated by nothing, because no record says why the projects as a whole fall short. What is done about it is stated by the project record. It starts when the portfolio strategy decision is taken or the portfolio governance decision is taken. It reads the project, strategic initiative, goal, budget, money summary, portfolio strategy and portfolio governance records. It is held to the decision rights and long term strategy records. The capabilities agent performs it. It writes the project record. It compiles portfolio view."
export const e13_2_1_3: Element = {
  id: "13.2.1.3", level: 4, parent: E13_2_1,
  pcf_id: 16404,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: PortfolioViewDocument, words: "the whole set of running projects" }, {
    expected: proposed([{ record: Goal }, { record: StrategicInitiative }, { decision: PortfolioStrategyDecision }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Project }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ record: PortfolioViewDocument }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why the projects as a whole fall short" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: PortfolioViewDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: PortfolioStrategyDecision, place: "inside" },
    { record: PortfolioGovernanceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
