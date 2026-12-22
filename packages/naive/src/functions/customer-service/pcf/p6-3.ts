// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_3_4_4_4, E6_5_4_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ServiceQualityComputation = owed("service-quality", "computation", "a computation with no module yet");
const WarrantyPerformanceComputation = owed("warranty-performance", "computation", "a computation with no module yet");
const ApproveOrRejectClaimDecision = owed("approve-or-reject-claim", "decision", "a decision kind with no module yet", "approve or reject claim");
const PursueRecoveryDecision = owed("pursue-recovery", "decision", "a decision kind with no module yet", "pursue recovery");
const ProductRegistration = owed("product-registration", "record-type", "the function views name it; its schema is not built");
const WarrantyPolicy = owed("warranty-policy", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12658, name: "Service products after sales"
// APQC PCF 8.0, element 12658, definition: "Assigning post-sales policies and paying claims on purchased products. This is a process that is an administrative function focused on creating rules (claim codes). This group ensures that claims are valid and are processed quickly. As well as to quickly determine responsibility for claim settlement. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the process for registering, repairing and making good products already sold"
// Ours, printed from the slots below, definition: "Manage the process for registering, repairing and making good products already sold, so that registering, repairing and making good products already sold comes out the same way each time, whoever does the work. What starts it is stated by the support case record and the sales order record. What it takes in is stated by the product record, the product registration record, the warranty policy record and the supplier record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record, the warranty policy record and the decision rights record. What comes out is stated by the support case record, the product registration record, the approve or reject claim decision and the pursue recovery decision. Whether it goes right is seen from warranty performance, which activity 6.5.4.2 computes and service quality, which task 6.3.4.4.4 computes. Who answers for it is stated by the process record. It starts when a registrable unit is sold, a customer registers a unit, a warranty claim arrives on a support channel, a claim's investigation names a supplier as responsible or a customer asks for service on a product. It reads the sales order, obligation, bug, payment, supplier, purchase order, recall, support policy, product, service offer, service engagement, team plan and relationship records. It is held to the consent, support policy and decision rights records. The customer service agent performs it. It writes the product registration, support case, survey and survey response records. It records the approve or reject claim, authorize payment and pursue recovery decisions. It raises a request to pay claim, a field service and part request, a corrective action request, a request to recover cost and a service resources request. It computes service quality. It compiles reply and service schedule."
export const e6_3: Element = {
  id: "6.3", level: 2, parent: E6,
  pcf_id: 12658,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "registering, repairing and making good products already sold" }, {
    start: proposed([{ record: SupportCase }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: ProductRegistration }, { record: WarrantyPolicy }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: WarrantyPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: SupportCase }, { record: ProductRegistration }, { decision: ApproveOrRejectClaimDecision }, { decision: PursueRecoveryDecision }], TEMPLATE_DRAFT),
    watched: proposed([{ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, { computed: ServiceQualityComputation, from: E6_3_4_4_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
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
