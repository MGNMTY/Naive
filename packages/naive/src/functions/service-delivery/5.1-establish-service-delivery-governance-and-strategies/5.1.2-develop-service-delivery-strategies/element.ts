import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4 } from "../../../capabilities/handles.ts";
import { E6_2_2 } from "../../../customer-service/handles.ts";
import { E8_7_3, E8_7_6, E8_7_8 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5, E5_1, E5_1_2_3, E5_3_2, E5_3_4, E5_4_2, E5_4_3 } from "../../handles.ts";
import { CustomerExperienceStrategy, FunctionSwitchControl, ResourceAvailability, ResourceAvailabilityComputation, ServiceDeliveryAgent, ServicePerformance, ServicePerformanceComputation, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../records/types/values.record.ts";

const ServiceCatalogueDocument = owed("service-catalogue", "document-kind", "a document kind with no module yet", "service catalogue");
const ListPriceRequest = owed("list-price", "request", "a request kind with no module yet", "list price");
const DeliveryDirectionDecided = owed("delivery-direction-decided", "trigger", "an event with no module yet", "the direction of service delivery is decided");
const ServiceProductLineAdded = owed("service-product-line-added", "trigger", "an event with no module yet", "a product line that sells a service is added");
const ShortfallCauseRecorded = owed("shortfall-cause-recorded", "trigger", "an event with no module yet", "the cause of a delivery shortfall is recorded");

// APQC PCF 8.0, element 20032, name: "Develop service delivery strategies"
// APQC PCF 8.0, element 20032, definition: "Constructing strategies that identify goals, policies, processes, and procedures in relation to service delivery. Review and validate strategies. Define the workplace layout and infrastructure."
// Ours, printed from the slots below, name: "Develop the strategy for delivering each service"
// Ours, printed from the slots below, definition: "Develop the strategy for delivering each service, so that the separate choices about delivering each service pull the same way. The goal it serves is stated by the goal record and the service level record. What stands in the way is stated by resource availability, which activity 5.1.2.3 computes and the service offer record. The approach chosen is stated by the service offer record. What it chooses not to do is stated by the service offer record. Why it should work is stated by the stakeholder profile record and the customer experience strategy record. Whether it works is seen from service performance, which process 5.3.4 computes. It is settled, and changed, only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the goal, stakeholder profile, customer experience strategy, product, supplier, people, team plan and service performance records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer, service level and policy records. It raises a list price request. It computes resource availability. It compiles service catalogue."
export const e5_1_2: Element = {
  id: "5.1.2", level: 3, parent: E5_1,
  pcf_id: 20032,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ServiceOffer, words: "delivering each service" }, {
    end: proposed([{ record: Goal }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    obstacle: proposed([{ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    approach: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: CustomerExperienceStrategy }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceOffer, type: "stored", place: "inside" },
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: ResourceAvailability, type: "computed", place: "inside", by: ResourceAvailabilityComputation },
    { record: ServiceCatalogueDocument, type: "compiled", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ListPriceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServicePerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: Values, source: E5 },
    { ref: Mission, source: E5 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DeliveryDirectionDecided },
    { kind: "event", ref: ServiceProductLineAdded },
    { kind: "event", ref: ShortfallCauseRecorded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E13_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
