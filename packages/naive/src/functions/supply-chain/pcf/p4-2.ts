// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E4, E4_2_1_5, E4_2_5_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Requisition } from "../../../records/types/requisition.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SpendProfileComputation = owed("spend-profile", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10216, name: "Procure materials and services"
// APQC PCF 8.0, element 10216, definition: "Creating a plan for procuring materials and services. Develop strategies for sourcing materials and services. Choose the most appropriate suppliers, and develop contracts with them. Order the materials and services as per the requirements. Manage relationships with suppliers. Suggested KPI"
// Ours, printed from the slots below, name: "Manage the process for buying materials and services"
// Ours, printed from the slots below, definition: "Manage the process for buying materials and services, so that buying materials and services comes out the same way each time, whoever does the work. What starts it is stated by the requisition record. What it takes in is stated by the procurement plan record, the supplier record and the budget record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the control record. What comes out is stated by the purchase order record and the supplier contract record. Whether it goes right is seen from spend profile, which activity 4.2.1.5 computes and supplier performance, which activity 4.2.5.2 computes. Who answers for it is stated by the process record. It starts when a person switches on procuring materials and services, the budget changes, the spend profile crosses a line, a category's spend crosses the line set in the procurement plan, a category's review falls due, a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship, logistics governance asks for a relationship, a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives, an invoice arrives, a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the spend register, goal, production strategy, forecast, quality standard, risk, budget, invoice, shipment, inspection, inventory item, stock position and support case records. It is held to the sourcing policy and its controls, function switch and decision rights records. The supply chain agent performs it. It writes the policy, control, procurement plan, supplier contract, purchase order, supplier and requisition records. It records the supplier status decision. It raises a contingency plan request, a request to open obligations, a request to send purchase order and a request to pay. It computes spend profile, supply match, supplier performance and delivered quality."
export const e4_2: Element = {
  id: "4.2", level: 2, parent: E4,
  pcf_id: 10216,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: PurchaseOrder, words: "buying materials and services" }, {
    start: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { record: Supplier }, { record: Budget }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    result: proposed([{ record: PurchaseOrder }, { record: SupplierContract }], TEMPLATE_DRAFT),
    watched: proposed([{ computed: SpendProfileComputation, from: E4_2_1_5 }, { computed: SupplierPerformanceComputation, from: E4_2_5_2 }], TEMPLATE_DRAFT),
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
