import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_3_1_1, E2_3_1_1_1 } from "../../../../handles.ts";
import { ProductsAgent, ProjectAndTeamRequest } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Partner } from "../../../../../../records/types/partner.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { Supplier } from "../../../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 19994, name: "Identify requirements for product/service design/development partners"
// APQC PCF 8.0, element 19994, definition: "Determining essential elements for collaborators involved in blueprint/development of product/service."
// Ours, printed from the slots below, name: "Define each requirement of the work an outside partner does on a product's design"
// Ours, printed from the slots below, definition: "Define each requirement of the work an outside partner does on a product's design, so that whoever makes the work an outside partner does on a product's design, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record and a project and team request that task 2.3.1.1.1 raises. Where it comes from is stated by the product capability record and the team plan record. What must meet it is stated by the partner record and the supplier record. By when it must hold is stated by the project record. That it holds is shown by nothing, because no record says how a partner's design work is checked. It is changed or dropped only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability, requirement and team plan records. It is held to the decision rights record. The products agent performs it. It raises a project and team request."
export const e2_3_1_1_1: Element = {
  id: "2.3.1.1.1", level: 5, parent: E2_3_1_1,
  pcf_id: 19994,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Partner, words: "the work an outside partner does on a product's design" }, {
    must_hold: proposed([{ record: Requirement }, { request: ProjectAndTeamRequest, raised_by: E2_3_1_1_1 }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ProductCapability }, { record: TeamPlan }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Partner }, { record: Supplier }], TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    check: proposed({ none: "no record says how a partner's design work is checked" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectAndTeamRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
