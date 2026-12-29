import { E8_7_2, E8_7_5_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision, SupplierPerformanceComputation, SupplierRequest, SupportDemandComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20877, name: "Develop IT support service sourcing strategy"
// APQC PCF 8.0, element 20877, definition: "Developing a strategy for sourcing resources to support users of IT services and solutions. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support."
// Ours, printed from the slots below, name: "Develop the strategy for whether the business or an outsider gives IT support"
// Ours, printed from the slots below, definition: "Develop the strategy for whether the business or an outsider gives IT support, so that the separate choices about whether the business or an outsider gives IT support pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the team plan record and the spend register record. The approach chosen is stated by the IT support model decision. What it chooses not to do is stated by the IT support model decision. Why it should work is stated by the service record, the team plan record and the spend register record. Whether it works is seen from supplier performance, which activity 4.2.5.2 computes and support demand, which activity 8.7.5.10 computes. It is settled, and changed, only by the decision rights record. It starts when the service record is written. It reads the service, team plan, spend register and service request records. The IT agent performs it. It writes the decision record and request records. It records the IT support model decision. It raises a supplier request."
export const e8_7_2_4: Element = {
  id: "8.7.2.4", level: 4, parent: E8_7_2,
  pcf_id: 20877,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Supplier, words: "whether the business or an outsider gives IT support" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: TeamPlan }, { record: SpendRegister }], TEMPLATE_DRAFT),
    approach: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Service }, { record: TeamPlan }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: SupplierPerformanceComputation }, { computed: SupportDemandComputation, from: E8_7_5_10 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
