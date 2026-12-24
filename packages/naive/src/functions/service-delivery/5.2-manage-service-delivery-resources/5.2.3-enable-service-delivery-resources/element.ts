import { BUSINESS } from "../../../../core/element-id.ts";
import { E6_2_1, E6_2_2, E6_3_2 } from "../../../customer-service/handles.ts";
import { E8_1_5, E8_1_6, E8_5_5, E8_7_6, E8_7_8 } from "../../../it/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2, E5_2_1_5, E5_2_3_1, E5_2_3_2, E5_2_3_3, E5_2_3_6, E5_2_3_7, E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "../../handles.ts";
import { DeliveryReadiness, DeliveryReadinessComputation, DeliveryTrainingRequest, FunctionSwitchControl, ServiceDeliveryAgent, SkillGap, SkillGapComputation, TrainingEffectiveness, TrainingEffectivenessComputation, TrainingMaterialsRequest } from "../../../shared/owed.ts";
import { E1_3_5 } from "../../../strategy/handles.ts";
import { E4_4_5 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";

const ServiceOfferProcedureChanged = owed("service-offer-procedure-changed", "trigger", "an event with no module yet", "the procedure of a service offer changes");
const PersonJoinedDelivery = owed("person-joined-delivery", "trigger", "an event with no module yet", "a new person joins delivery");
const AgentJoinedDelivery = owed("agent-joined-delivery", "trigger", "an event with no module yet", "a new agent joins delivery");
const SkillGapNamedMissingSkill = owed("skill-gap-named-missing-skill", "trigger", "an event with no module yet", "the skill gap names a missing skill");

// APQC PCF 8.0, element 12127, name: "Enable service delivery resources"
// APQC PCF 8.0, element 12127, definition: "Instituting training to enable resources to provide service delivery to the customer. Develop a training plan. Create materials that provide for operation and technical training. Schedule, perform, and evaluate training."
// Ours, printed from the slots below, name: "Arrange the training in delivering each service"
// Ours, printed from the slots below, definition: "Arrange the training in delivering each service, so that people can do what delivering each service asks of them, and not only recall it. What people cannot do yet is stated by skill gap, which activity 5.2.1.5 computes. Who is trained is stated by a delivery training request that activity 5.2.3.1 raises. What they learn is stated by the service offer record and a training materials request that activity 5.2.3.2 raises. When it happens, and who gives it, is stated by a delivery training request that activity 5.2.3.3 raises. That they can do it now is shown by delivery readiness, which activity 5.2.3.6 computes and training effectiveness, which activity 5.2.3.7 computes. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer, skill gap, people and training record records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request and a training materials request. It computes delivery readiness and training effectiveness."
export const e5_2_3: Element = {
  id: "5.2.3", level: 3, parent: E5_2,
  pcf_id: 12127,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ServiceOffer, words: "delivering each service" }, {
    gap: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    who: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    content: proposed([{ record: ServiceOffer }, { request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }], TEMPLATE_DRAFT),
    when: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, TEMPLATE_DRAFT),
    worked: proposed([{ computed: DeliveryReadinessComputation, from: E5_2_3_6 }, { computed: TrainingEffectivenessComputation, from: E5_2_3_7 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeliveryReadiness, type: "computed", place: "inside", by: DeliveryReadinessComputation },
    { record: TrainingEffectiveness, type: "computed", place: "inside", by: TrainingEffectivenessComputation },
    { record: DeliveryTrainingRequest, type: "stored", place: "inside" },
    { record: TrainingMaterialsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: People, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceOfferProcedureChanged },
    { kind: "event", ref: PersonJoinedDelivery },
    { kind: "event", ref: AgentJoinedDelivery },
    { kind: "event", ref: SkillGapNamedMissingSkill },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable resources to provide service delivery to the customer", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E6_2_2,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E5_4_3,"kind":"mechanism"},{"to":E8_5_5,"kind":"mechanism"},{"to":E6_3_2,"kind":"mechanism"},{"to":E8_1_5,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E1_3_5,"kind":"mechanism"},{"to":E4_4_5,"kind":"mechanism"},{"to":E6_2_1,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E5_4_1,"kind":"mechanism"},{"to":E8_1_6,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
