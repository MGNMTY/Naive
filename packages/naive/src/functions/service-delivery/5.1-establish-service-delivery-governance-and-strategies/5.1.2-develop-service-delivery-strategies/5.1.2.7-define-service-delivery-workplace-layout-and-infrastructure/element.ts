import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../../records/types/service-system.record.ts";

// APQC PCF 8.0, element 20039, name: "Define service delivery workplace layout and infrastructure"
// APQC PCF 8.0, element 20039, definition: "Creating a workplace that best serves the needs of the organization and customer through strategic layout and infrastructure."
// Ours, printed from the slots below, name: "Draw up the design of the workplace and equipment behind each service"
// Ours, printed from the slots below, definition: "Draw up the design of the workplace and equipment behind each service, so that whoever makes the workplace and equipment behind each service knows what to make, and it does what it is for once made. What it must do is stated by the service offer record. Its parts, and how they fit, are stated by the service offer record. How it behaves in use is stated by nothing, because a service offer lists what the workplace needs and not how it works in use. What it must stay within is stated by the service offer record and the policy record. Why this was chosen is stated by nothing, because no record says why one layout was chosen over another. That it works is shown by the service system record. It is approved only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service offer record. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_7: Element = {
  id: "5.1.2.7", level: 4, parent: E5_1_2,
  pcf_id: 20039,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceOffer, words: "the workplace and equipment behind each service" }, {
    does: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    behaves: proposed({ none: "a service offer lists what the workplace needs and not how it works in use" }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ServiceOffer }, { record: Policy }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one layout was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceOffer, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
