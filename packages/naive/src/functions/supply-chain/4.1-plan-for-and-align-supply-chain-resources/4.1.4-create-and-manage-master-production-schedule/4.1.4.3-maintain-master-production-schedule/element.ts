import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AvailableToPromise, MasterProductionScheduleDocument, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_4, E4_4_3_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 17041, name: "Maintain master production schedule"
// APQC PCF 8.0, element 17041, definition: "Supervising and overseeing the plan for internal activities such as production, inventory, and staffing. Set the quantity of items to produce each week of a short-range planning horizon."
// Ours, printed from the slots below, name: "Maintain the schedule for each batch already planned"
// Ours, printed from the slots below, definition: "Maintain the schedule for each batch already planned, so that everyone and everything each batch already planned needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the procurement plan record and stock position, which activity 4.4.3.1 computes. What must come before what is stated by the master production schedule record. What gives way when two collide is stated by the production strategy record. An item is moved only by the decision rights record. It starts when a demand forecast is accepted, the constrained materials plan is accepted or a week of the short horizon closes. It reads the production order, forecast, procurement plan, stock position and available to promise records. It is held to the production strategy record. The supply chain agent performs it. It writes the production order record. It compiles master production schedule."
export const e4_1_4_3: Element = {
  id: "4.1.4.3", level: 4, parent: E4_1_4,
  pcf_id: 17041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "each batch already planned" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ProcurementPlan }, { computed: StockPositionComputation, from: E4_4_3_1 }], TEMPLATE_DRAFT),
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
    { record: ProductionOrder, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: AvailableToPromise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ProductionStrategy, source: E4_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
