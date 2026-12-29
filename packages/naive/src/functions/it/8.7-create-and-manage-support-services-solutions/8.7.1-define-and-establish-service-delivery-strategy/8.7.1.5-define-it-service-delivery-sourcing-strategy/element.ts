import { E8_1_7_1, E8_7_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItDeliveryModelDecision, ItServicePerformanceComputation, SupplierPerformanceComputation, SupplierRequest } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20872, name: "Define IT service delivery sourcing strategy"
// APQC PCF 8.0, element 20872, definition: "Defining a strategy for sourcing delivery of IT services and solutions. Examine the pros and cons of various sources that can support the delivery process. Select the most feasible and cost-effective sources."
// Ours, printed from the slots below, name: "Define the strategy for whether the business or an outsider delivers each IT service"
// Ours, printed from the slots below, definition: "Define the strategy for whether the business or an outsider delivers each IT service, so that the separate choices about whether the business or an outsider delivers each IT service pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the spend register record. The approach chosen is stated by the IT delivery model decision. What it chooses not to do is stated by the IT delivery model decision. Why it should work is stated by the service record, the supplier record and the spend register record. Whether it works is seen from supplier performance, which activity 4.2.5.2 computes and it service performance, which activity 8.1.7.1 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the service, spend register, budget, supplier and team plan records. It is held to the decision rights record. The IT agent performs it. It writes the decision record and request records. It records the IT delivery model decision. It raises a supplier request."
export const e8_7_1_5: Element = {
  id: "8.7.1.5", level: 4, parent: E8_7_1,
  pcf_id: 20872,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Supplier, words: "whether the business or an outsider delivers each IT service" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    approach: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Service }, { record: Supplier }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: SupplierPerformanceComputation }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDeliveryModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_7_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
