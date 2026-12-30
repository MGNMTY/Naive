import { E6_2_1, E6_2_2, E6_2_3, E6_5_1 } from "../../../customer-service/handles.ts";
import { E8_5_5, E8_7, E8_7_5_10, E8_7_6, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ItAgent, ItSupportModelDecision, SupplierRequest, SupportDemandComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";

const FirstServiceRequestMade = owed("first-service-request-made", "trigger", "an event with no module yet", "the first service request is made");
const SupportLoadCrossedLine = owed("support-load-crossed-line", "trigger", "an event with no module yet", "support load crosses a line");

// APQC PCF 8.0, element 20873, name: "Define and develop service support strategy"
// APQC PCF 8.0, element 20873, definition: "Defining and creating a strategy for provision of support to users of IT services and solutions."
// Ours, printed from the slots below, name: "Define the strategy for supporting the people who use IT"
// Ours, printed from the slots below, definition: "Define the strategy for supporting the people who use IT, so that the separate choices about supporting the people who use IT pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the support case record. The approach chosen is stated by the IT support model decision. What it chooses not to do is stated by the IT support model decision. Why it should work is stated by the support case record, the service record and the spend register record. Whether it works is seen from support demand, which activity 8.7.5.10 computes. It is settled, and changed, only by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the support policy, support case, product, service, team plan, spend register, configuration item, service request, process and connection records. The IT agent performs it. It writes the service, request, decision record and ranking records. It records the IT support model decision. It raises a supplier request."
export const e8_7_2: Element = {
  id: "8.7.2", level: 3, parent: E8_7,
  pcf_id: 20873,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: SupportPolicy, words: "supporting the people who use IT" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: SupportCase }, { record: Service }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FirstServiceRequestMade },
    { kind: "event", ref: SupportLoadCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E6_5_1,"kind":"control"},{"to":E8_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
