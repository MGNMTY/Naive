import { E13_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, ProjectActivationDecision, WorkItem } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 16411, name: "Establish project scope"
// APQC PCF 8.0, element 16411, definition: "Establishing the horizons of business projects. Identify the objectives of the program, along with the resource requirements. Assess the readiness for the project management approach. Identify methodologies for project management. Obtain funding. Develop performance measures and indicators."
// Ours, printed from the slots below, name: "Set up the project for newly proposed work"
// Ours, printed from the slots below, definition: "Set up the project for newly proposed work, so that newly proposed work is finished once, on time, for what was agreed. What it makes is stated by the project record and the requirement record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record and the budget record. Who works on it is stated by the team plan record and the people record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, goal, strategic initiative, budget, team plan, people and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project and metric records. It records the project activation decision."
export const e13_2_3_1: Element = {
  id: "13.2.3.1", level: 4, parent: E13_2_3,
  pcf_id: 16411,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "newly proposed work" }, {
    result: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProjectActivationDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13_2_3 },
    { ref: DecisionRights, source: E13_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
