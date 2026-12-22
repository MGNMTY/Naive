// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E4, E4_2_1_3, E4_4_3_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StockPositionComputation = owed("stock-position", "computation", "a computation with no module yet");
const ProductionStrategy = owed("production-strategy", "record-type", "the function views name it; its schema is not built");
const ContingencyPlanRequest = owed("contingency-plan", "request", "a request kind with no module yet", "contingency plan");

// APQC PCF 8.0, element 10215, name: "Plan for and align supply chain resources"
// APQC PCF 8.0, element 10215, definition: "Creating strategies for production and materials. Handle the demand for the products of the organization. Develop plans for handling materials. Develop and administer the schedule for master production. Plan for distribution requirements and its constraints by reviewing and assessing distribution policies and performance and by establishing quality standards and procedures. Suggested KPIs"
// Ours, printed from the slots below, name: "Plan the resources for making physical products and getting them to customers"
// Ours, printed from the slots below, definition: "Plan the resources for making physical products and getting them to customers, so that the work of making physical products and getting them to customers is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the bill of materials record and the procurement plan record. What is there is stated by stock position, which activity 4.4.3.1 computes and the production strategy record. When it is needed is stated by the production order record. Where it comes from is stated by the supplier record. What it costs is stated by the budget record. What happens when there is not enough is stated by a contingency plan request that activity 4.2.1.3 raises. It starts when a goal changes, a product line changes, the intake of a new business is finished, a period ends, a sales order lands outside the forecast band, a person switches on planning and aligning supply chain resources, a bill of materials changes, a supplier's capacity changes, a demand forecast is accepted, the constrained materials plan is accepted, a week of the short horizon closes, a demand forecast is recorded, a destination is added, a partner is added, dispatch plan attainment falls below its line, a distribution plan is drafted, a facility changes, a lease changes, a carrier changes, the review date on the distribution plan arrives, dispatch plan attainment crosses a line, landed cost crosses a line, capacity utilization crosses a line, a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the goal, constraints, opportunity, supplier contract, forecast, sales order, stock position, shipment, purchase order, relationship, lease, fixed asset, budget, supplier, product, bill of materials, support case, obligation and nonconformance trend records. It is held to the Supply chain's own approved policies, labor and materials policy, production strategy, decision rights, function switch and obligation records. The supply chain agent performs it. It writes the production strategy, production order, inventory item, procurement plan, policy and quality standard records. It records the consensus forecast and method and distribution network decisions. It raises a procedure request, an infrastructure request, a demand forecast request, a request to bill of materials revision, a storage facility request, a sourcing relationship request and a request to send specification. It computes available to promise, forecast accuracy, production network model, dispatch attainment, landed cost and capacity utilization. It compiles master production schedule and quality specification."
export const e4_1: Element = {
  id: "4.1", level: 2, parent: E4,
  pcf_id: 10215,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: Product, words: "making physical products and getting them to customers" }, {
    what: proposed([{ record: BillOfMaterials }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    have: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: ProductionStrategy }], TEMPLATE_DRAFT),
    when: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ request: ContingencyPlanRequest, raised_by: E4_2_1_3 }, TEMPLATE_DRAFT),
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
