import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_8 } from "../../../assets/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { FunctionSwitchControl, MeasuresRequest, OutsourcingRequest, SupplyChainAgent, SupportPolicyChanged, TransportCost, TransportCostComputation } from "../../../shared/owed.ts";
import { E4_1_6, E4_4, E4_4_1_5, E4_4_1_6, E4_4_2, E4_4_3, E4_4_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../records/types/production-strategy.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const LogisticsAndWarehousingSwitchedOn = owed("logistics-and-warehousing-switched-on", "trigger", "an event with no module yet", "logistics and warehousing switches on");
const TransportCostCrossedLine = owed("transport-cost-crossed-line", "trigger", "an event with no module yet", "transport cost crosses a line");

// APQC PCF 8.0, element 10338, name: "Provide logistics governance"
// APQC PCF 8.0, element 10338, definition: "Outlining the strategy for managing logistics. Translate customer requirements logistic requirements. Create an efficient logistic network and outsourcing portions of logistics activities. Design a logistics strategy that optimizes transportation costs and schedule. Define key performance indicators."
// Ours, printed from the slots below, name: "Set up the governance of how goods are stored and moved"
// Ours, printed from the slots below, definition: "Set up the governance of how goods are stored and moved, so that decisions about how goods are stored and moved are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the procurement plan record and the policy record. Who holds each decision is stated by the decision rights record. Each decision is held to the support policy record. Whether the rules are kept is seen from transport cost, which activity 4.4.1.5 computes and a measures request that activity 4.4.1.6 raises. A broken rule is answered by nothing, because no record says what follows when a rule on storing or moving goods is broken. The governance itself changes only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the support policy, production strategy, procurement plan, shipment, supplier and relationship records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the procurement plan and policy records. It raises an outsourcing request and a measures request. It computes transport cost."
export const e4_4_1: Element = {
  id: "4.4.1", level: 3, parent: E4_4,
  pcf_id: 10338,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: Shipment, words: "how goods are stored and moved" }, {
    decisions: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    watching: proposed([{ computed: TransportCostComputation, from: E4_4_1_5 }, { request: MeasuresRequest, raised_by: E4_4_1_6 }], TEMPLATE_DRAFT),
    remedy: proposed({ none: "no record says what follows when a rule on storing or moving goods is broken" }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcurementPlan, type: "stored", place: "inside" },
    { record: TransportCost, type: "computed", place: "inside", by: TransportCostComputation },
    { record: OutsourcingRequest, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: MeasuresRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LogisticsAndWarehousingSwitchedOn },
    { kind: "event", ref: SupportPolicyChanged },
    { kind: "event", ref: TransportCostCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E4_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_1_6,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E4_4_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
