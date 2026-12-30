import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MasterProductionScheduleDocument, ProductionNetworkModel, ProductionNetworkModelComputation, StockPosition, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_4, E4_1_4_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 20024, name: "Create master production schedule"
// APQC PCF 8.0, element 20024, definition: "Creating the plan for internal activities such as production, inventory, and staffing. Include forecasted quantity of items to produce based on inputs from sales planning, demand planning/forecasting, and supply chain partners."
// Ours, printed from the slots below, name: "Create the schedule for each batch to make in the period ahead"
// Ours, printed from the slots below, definition: "Create the schedule for each batch to make in the period ahead, so that everyone and everything each batch to make in the period ahead needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the procurement plan record and production network model, which activity 4.1.4.1 computes. What must come before what is stated by the master production schedule record. What gives way when two collide is stated by the production strategy record. An item is moved only by the decision rights record. It starts when the production network model record is written. It reads the forecast, procurement plan, stock position and production network model records. It is held to the production strategy record. The supply chain agent performs it. It writes the production order record. It compiles master production schedule."
export const e4_1_4_2: Element = {
  id: "4.1.4.2", level: 4, parent: E4_1_4,
  pcf_id: 20024,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ScheduleTemplate, { of: Forecast, words: "each batch to make in the period ahead" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { computed: ProductionNetworkModelComputation, from: E4_1_4_1 }], TEMPLATE_DRAFT),
    order: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: ProductionNetworkModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ProductionStrategy, source: E4_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
