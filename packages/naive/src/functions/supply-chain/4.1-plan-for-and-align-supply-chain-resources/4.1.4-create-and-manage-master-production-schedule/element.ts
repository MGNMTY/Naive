import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AvailableToPromise, FunctionSwitchControl, MasterProductionScheduleDocument, ProductionNetworkModel, ProductionNetworkModelComputation, StockPosition, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4, E4_1, E4_1_4_1 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../records/types/production-strategy.record.ts";

const DemandForecastAccepted = owed("demand-forecast-accepted", "trigger", "an event with no module yet", "a demand forecast is accepted");
const ConstrainedMaterialsPlanAccepted = owed("constrained-materials-plan-accepted", "trigger", "an event with no module yet", "the constrained materials plan is accepted");
const ShortHorizonWeekEnded = owed("short-horizon-week-ended", "trigger", "a schedule with no module yet", "a week of the short horizon closes");

// APQC PCF 8.0, element 10224, name: "Create and manage master production schedule"
// APQC PCF 8.0, element 10224, definition: "Taking care of the master production plan. The master production includes creation and implementation of the site-level production plan, as well as management of the inventory that is currently in the production process."
// Ours, printed from the slots below, name: "Create and manage the schedule for making products"
// Ours, printed from the slots below, definition: "Create and manage the schedule for making products, so that everyone and everything making products needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and production network model, which activity 4.1.4.1 computes. What must come before what is stated by the master production schedule record. What gives way when two collide is stated by the production strategy record. An item is moved only by the decision rights record. It starts when a demand forecast is accepted, the constrained materials plan is accepted or a week of the short horizon closes. It reads the forecast, procurement plan, production strategy, bill of materials, stock position and available to promise records. It is held to the function switch and production strategy records. The supply chain agent performs it. It writes the production order record. It computes production network model. It compiles master production schedule."
export const e4_1_4: Element = {
  id: "4.1.4", level: 3, parent: E4_1,
  pcf_id: 10224,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("create and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "making products" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { computed: ProductionNetworkModelComputation, from: E4_1_4_1 }], TEMPLATE_DRAFT),
    order: proposed({ record: MasterProductionScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: ProductionNetworkModel, type: "computed", place: "inside", by: ProductionNetworkModelComputation },
    { record: MasterProductionScheduleDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: AvailableToPromise, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: ProductionStrategy, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DemandForecastAccepted },
    { kind: "event", ref: ConstrainedMaterialsPlanAccepted },
    { kind: "schedule", ref: ShortHorizonWeekEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
