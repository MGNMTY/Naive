import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_2 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 16824, name: "Develop plan for new product/service development and introduction/launch"
// APQC PCF 8.0, element 16824, definition: "Developing a program and managing a perspective for new product/service introduction and launch."
// Ours, printed from the slots below, name: "Write the plan for building and launching the next version of a product"
// Ours, printed from the slots below, definition: "Write the plan for building and launching the next version of a product, so that those who work on building and launching the next version of a product reach one result by a date, and each knows their part. The result it is meant to reach is stated by the version scope record. The work that gets there is stated by the version scope record and the project record. Who does each part is stated by the project record. By when each part is done is stated by the version scope record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by the validation plan record. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the version scope, product, product capability, project and bug records. It is held to the decision rights record. The products agent performs it. It writes the version scope record."
export const e2_1_2_1: Element = {
  id: "2.1.2.1", level: 4, parent: E2_1_2,
  pcf_id: 16824,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: VersionScope, words: "building and launching the next version of a product" }, {
    result: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    work: proposed([{ record: VersionScope }, { record: Project }], TEMPLATE_DRAFT),
    who: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VersionScope, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Project, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
