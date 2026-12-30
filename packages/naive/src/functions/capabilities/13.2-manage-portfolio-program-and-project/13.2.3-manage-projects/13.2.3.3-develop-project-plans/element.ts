import { E13_2_3, E13_2_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ItRequirementsRequest, PortfolioGovernanceDecision, ProjectPerformanceComputation, ProjectResourcesRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStep } from "../../../../../records/types/project-step.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 16413, name: "Develop project plans"
// APQC PCF 8.0, element 16413, definition: "Defining the resources and their roles. Identify IT requirements. Create plans for effective training and communication. Design reward approaches. Plan the launch of project. Deploy the project."
// Ours, printed from the slots below, name: "Write the plan for an approved project"
// Ours, printed from the slots below, definition: "Write the plan for an approved project, so that those who work on an approved project reach one result by a date, and each knows their part. The result it is meant to reach is stated by the project record. The work that gets there is stated by the project record. Who does each part is stated by the team plan record and the project record. By when each part is done is stated by the project record. The money and hours it may use are stated by the project record and the budget record. What it takes for granted is stated by nothing, because no record says what a project plan takes for granted. Whether it is on course is seen from project performance, which activity 13.2.3.5 computes. It is approved only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, budget, team plan and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project and project step records. It raises a project resources request and an IT requirements request."
export const e13_2_3_3: Element = {
  id: "13.2.3.3", level: 4, parent: E13_2_3,
  pcf_id: 16413,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Project, words: "an approved project" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: Project }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a project plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ProjectPerformanceComputation, from: E13_2_3_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectResourcesRequest, type: "stored", place: "inside" },
    { record: ItRequirementsRequest, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
