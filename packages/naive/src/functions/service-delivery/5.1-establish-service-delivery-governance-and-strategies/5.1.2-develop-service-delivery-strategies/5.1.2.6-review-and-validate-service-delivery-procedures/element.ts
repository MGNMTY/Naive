import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2, E5_2_3_6, E5_3_4 } from "../../../handles.ts";
import { DeliveryReadinessComputation, ServiceDeliveryAgent, ServicePerformance, ServicePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 20038, name: "Review and validate service delivery procedures"
// APQC PCF 8.0, element 20038, definition: "Revisioning service delivery procedures that fall short of performance parameters. Realign procedures with specified expectations in order to provide successful service delivery."
// Ours, printed from the slots below, name: "Make each change to a delivery procedure that falls short"
// Ours, printed from the slots below, definition: "Make each change to a delivery procedure that falls short, so that a delivery procedure that falls short is altered on purpose, and what depended on the old way still works. What is altered is stated by the service offer record. Why it is made is stated by service performance, which process 5.3.4 computes and the service level record. Whom and what it touches is stated by the service offer record and delivery readiness, which activity 5.2.3.6 computes. What could go wrong is stated by nothing, because no record says what could go wrong when a delivery procedure changes. How it is undone is stated by nothing, because no record says how a changed delivery procedure is put back. It is approved only by the decision rights record. That it took hold is shown by service performance, which process 5.3.4 computes. It starts when the service level record is written. It reads the service offer, service level and service performance records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_6: Element = {
  id: "5.1.2.6", level: 4, parent: E5_1_2,
  pcf_id: 20038,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ServiceOffer, words: "a delivery procedure that falls short" }, {
    from_to: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    touches: proposed([{ record: ServiceOffer }, { computed: DeliveryReadinessComputation, from: E5_2_3_6 }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a delivery procedure changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed delivery procedure is put back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ServicePerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
