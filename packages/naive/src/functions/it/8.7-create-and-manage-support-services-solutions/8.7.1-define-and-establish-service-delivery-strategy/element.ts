import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4 } from "../../../capabilities/handles.ts";
import { E6_2_1 } from "../../../customer-service/handles.ts";
import { E8_1_6, E8_1_7_1, E8_2_5, E8_5_5, E8_7, E8_7_3, E8_7_6, E8_7_7, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { IntakeFinished, ItAgent, ItDeliveryModelDecision, ItServicePerformanceComputation, SupplierRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";

const ServiceCatalogChanged = owed("service-catalog-changed", "trigger", "an event with no module yet", "the service catalog changes");

// APQC PCF 8.0, element 20867, name: "Define and establish service delivery strategy"
// APQC PCF 8.0, element 20867, definition: "Defining and establishing strategy for delivering IT services and solutions to the users. Design an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions."
// Ours, printed from the slots below, name: "Define the strategy for delivering IT services"
// Ours, printed from the slots below, definition: "Define the strategy for delivering IT services, so that the separate choices about delivering IT services pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and it service performance, which activity 8.1.7.1 computes. The approach chosen is stated by the IT delivery model decision. What it chooses not to do is stated by the IT delivery model decision. Why it should work is stated by the service record, the product record and the spend register record. Whether it works is seen from it service performance, which activity 8.1.7.1 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the goal, product, service, spend register, budget, supplier, team plan, decision rights, configuration item and obligation records. It is held to the decision rights record. The IT agent performs it. It writes the request and decision record records. It records the IT delivery model decision. It raises a supplier request."
export const e8_7_1: Element = {
  id: "8.7.1", level: 3, parent: E8_7,
  pcf_id: 20867,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Service, words: "delivering IT services" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }], TEMPLATE_DRAFT),
    approach: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Service }, { record: Product }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDeliveryModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: DecisionRights, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ServiceCatalogChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver the IT services and solutions", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E13_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
