import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_2_1 } from "../../../capabilities/handles.ts";
import { E8_5_1 } from "../../../it/handles.ts";
import { E3_2_1, E3_2_3, E3_3_3, E3_3_4, E3_3_8, E3_3_9 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1_1, E2_1_2, E2_1_3, E2_1_4, E2_3, E2_3_2 } from "../../handles.ts";
import { BugReported, DeliveryProcessTrialRequest, ProductsAgent, ProjectAndTeamRequest, StakeholderProfile, SupplierCollaborationRequest, WarrantyPolicy, WorkItem } from "../../../shared/owed.ts";
import { E1_4_1, E1_4_2 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MarketingDesignSystem } from "../../../../records/types/marketing-design-system.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";

const CapabilityRequirementsAccepted = owed("capability-requirements-accepted", "trigger", "an event with no module yet", "a capability's requirements are accepted");

// APQC PCF 8.0, element 19993, name: "Design and prototype products and services"
// APQC PCF 8.0, element 19993, definition: "Sketching and standardizing product and service based on the market. Analyze the data market competitiveness and innovation attained for the product and service development."
// Ours, printed from the slots below, name: "Make and test the design of a product from first sketch to working model"
// Ours, printed from the slots below, definition: "Make and test the design of a product from first sketch to working model, so that whoever makes a product from first sketch to working model knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product capability record and the work item record. How it behaves in use is stated by the work item record. What it must stay within is stated by the requirement record and the budget record. Why this was chosen is stated by the product capability record. That it works is shown by the work item record and the bug record. It is approved only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product, product capability, requirement, work item, bug, warranty policy, project, team plan, marketing design system, stakeholder profile, validation pricing, budget, supplier and money summary records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability, work item, bug and warranty policy records. It raises a project and team request, a delivery process trial request and a supplier collaboration request."
export const e2_3_1: Element = {
  id: "2.3.1", level: 3, parent: E2_3,
  pcf_id: 19993,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product from first sketch to working model" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: WorkItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: WorkItem }, { record: Bug }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: WorkItem, type: "stored", place: "inside" },
    { record: Bug, type: "stored", place: "inside" },
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: ProjectAndTeamRequest, type: "stored", place: "inside" },
    { record: DeliveryProcessTrialRequest, type: "stored", place: "inside" },
    { record: SupplierCollaborationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: Bug, place: "inside" },
    { record: WarrantyPolicy, place: "inside" },
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: MarketingDesignSystem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Requirement, source: E2 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityRequirementsAccepted },
    { kind: "event", ref: BugReported },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_2_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_3_9,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_3_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_3_4,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E2_1_2,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E2_1_3,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E8_5_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
