import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1, E2_3_1_1 } from "../../../handles.ts";
import { ProductsAgent, ProjectAndTeamRequest, WorkItem } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10083, name: "Assign resources to product/service project"
// APQC PCF 8.0, element 10083, definition: "Allocating resources to the design, development, and evaluation of product/service concepts. Allocate funds, personnel, and time for developing the new and/or revised products/services. Begin to design the potential new product/service concepts that have been prioritized and selected for further development."
// Ours, printed from the slots below, name: "Assign the resources for designing and building a product"
// Ours, printed from the slots below, definition: "Assign the resources for designing and building a product, so that the work of designing and building a product is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the work item record and the requirement record. What is there is stated by the team plan record and the budget record. When it is needed is stated by the project record. Where it comes from is stated by a project and team request that activity 2.3.1.1 raises. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because no record says which work waits when people or money run short. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability, requirement, project, team plan and budget records. It is held to the decision rights record. The products agent performs it. It writes the work item record. It raises a project and team request."
export const e2_3_1_1: Element = {
  id: "2.3.1.1", level: 4, parent: E2_3_1,
  pcf_id: 10083,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: Project, words: "designing and building a product" }, {
    what: proposed([{ record: WorkItem }, { record: Requirement }], TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: Budget }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed({ request: ProjectAndTeamRequest, raised_by: E2_3_1_1 }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says which work waits when people or money run short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkItem, type: "stored", place: "inside" },
    { record: ProjectAndTeamRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
