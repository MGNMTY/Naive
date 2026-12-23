import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E5_4_1_6 } from "../../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20067, name: "Establish engagement rules"
// APQC PCF 8.0, element 20067, definition: "Establishing guidelines for how resources engage with the customer. For example, set rules of accountability, interaction, and accommodation when engaging the customer. Resources should be polite, empathetic, and attentive."
// Ours, printed from the slots below, name: "Set the policy on how staff treat a customer during a service"
// Ours, printed from the slots below, definition: "Set the policy on how staff treat a customer during a service, so that every case of how staff treat a customer during a service is decided the same way, without asking each time. The rules are stated by the service engagement record. Whom and what they bind is stated by the service engagement record. The figures it fixes are stated by nothing, because the rules for dealing with a customer fix no figures. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from the support case record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the rules end with the service and no date is set to read them again. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_6_2: Element = {
  id: "5.4.1.6.2", level: 5, parent: E5_4_1_6,
  pcf_id: 20067,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Relationship, words: "how staff treat a customer during a service" }, {
    rules: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    binds: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    limits: proposed({ none: "the rules for dealing with a customer fix no figures" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the rules end with the service and no date is set to read them again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
