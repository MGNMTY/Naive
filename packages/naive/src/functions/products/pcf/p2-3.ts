// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E2, E2_3_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProductTemplate } from "../../metamodel/head-nouns.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const WorkItem = owed("work-item", "record-type", "the function views name it; its schema is not built");
const PrepareDeliveryRequest = owed("prepare-delivery", "request", "a request kind with no module yet", "prepare delivery");

// APQC PCF 8.0, element 10062, name: "Develop products and services"
// APQC PCF 8.0, element 10062, definition: "Developing new products/services from scratch, including all activities associated with the design, prototyping, evaluation, and market testing of these planned offerings. Suggested KPIs"
// Ours, printed from the slots below, name: "Develop each product or service in the set chosen for building"
// Ours, printed from the slots below, definition: "Develop each product or service in the set chosen for building, so that the customers the set chosen for building is for get what they pay for, and the business earns from it. Which customers it is for is stated by the product record and the stakeholder profile record. What it does for them is stated by the product capability record. What it is made of is stated by the product capability record and the work item record. What it costs them is stated by the validation pricing record. How it reaches them is stated by a request to prepare delivery that process 2.3.3 raises. Whether it is being made, sold or withdrawn is stated by the product capability record. What it earns is seen from nothing, because a product earns nothing until it is launched. It starts when a capability's requirements are accepted, a bug is reported, a capability has a working prototype, the founder decided to continue after the market test, and a version scope is committed, warranty claims cross a line, a capability is about to launch, a P0 bug names a hazard or a risk names a hazard. It reads the project, team plan, marketing design system, requirement, stakeholder profile, validation problem, validation plan, validation interview, validation feedback, market analysis, competitor, opportunity, product market fit, market study, version scope, connection, fixed asset, purchase order, budget, software release, validation pricing, marketing message, money summary, product, support policy, support case, obligation, risk, supplier, process and relationship records. It is held to the requirement, pre-registration rule, decision rights, venture phase, publication policy and obligation records. The products agent performs it. It writes the work item, bug, product capability and warranty policy records. It records the continue, change or stop, launch readiness, warranty promise and recall strategy decisions. It raises a project and team request, a delivery process trial request, a supplier collaboration request, a request to record market test, a request to prepare delivery, a change request, a supplier warranty terms request, a request to communicate warranty, a recall procedure request and a request to register hazards. It computes initial run monitoring."
export const e2_3: Element = {
  id: "2.3", level: 2, parent: E2,
  pcf_id: 10062,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProductTemplate, { of: ProductCapability, words: "the set chosen for building" }, {
    for: proposed([{ record: Product }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    benefit: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: WorkItem }], TEMPLATE_DRAFT),
    price: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    delivered: proposed({ request: PrepareDeliveryRequest, raised_by: E2_3_3 }, TEMPLATE_DRAFT),
    stage: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    earns: proposed({ none: "a product earns nothing until it is launched" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
