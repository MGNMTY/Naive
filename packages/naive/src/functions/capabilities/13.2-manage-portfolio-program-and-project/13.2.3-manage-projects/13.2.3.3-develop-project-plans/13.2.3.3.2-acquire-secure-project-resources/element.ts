import { E13_2_3_3, E13_2_3_3_2 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, ProjectResourcesRequest } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20142, name: "Acquire/secure project resources"
// APQC PCF 8.0, element 20142, definition: "Procuring the necessary resources outlined in Define roles and resources [11123]"
// Ours, printed from the slots below, name: "Obtain the resources for an approved project"
// Ours, printed from the slots below, definition: "Obtain the resources for an approved project, so that the work of an approved project is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by a project resources request that task 13.2.3.3.2 raises and the project record. What is there is stated by the team plan record and the people record. When it is needed is stated by the project record. Where it comes from is stated by a project resources request that task 13.2.3.3.2 raises. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because no record says what gives way when a project is short of people or money. It starts when the project record is written. It reads the project, budget and team plan records. It is held to the portfolio governance record. The capabilities agent performs it. It raises a project resources request."
export const e13_2_3_3_2: Element = {
  id: "13.2.3.3.2", level: 5, parent: E13_2_3_3,
  pcf_id: 20142,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("obtain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ProjectResourcesRequest, words: "an approved project" }, {
    what: proposed([{ request: ProjectResourcesRequest, raised_by: E13_2_3_3_2 }, { record: Project }], TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed({ request: ProjectResourcesRequest, raised_by: E13_2_3_3_2 }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a project is short of people or money" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
