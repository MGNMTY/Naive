import { E8_1_1_2, E8_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItCustomerCapabilityComputation, ItServiceCatalogDocument } from "../../../../shared/owed.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20621, name: "Create IT marketing messages"
// APQC PCF 8.0, element 20621, definition: "Developing concise statements that position the value proposition around the pressing concerns of the internal IT user base, thereby showing how the IT offerings are the right fit for a segment of IT customers."
// Ours, printed from the slots below, name: "Write the communication about the benefit of each IT service"
// Ours, printed from the slots below, definition: "Write the communication about the benefit of each IT service, so that the people the benefit of each IT service matters to know what they need to know, in time to use it. Whom it is for is stated by the service record. What it says is stated by the IT service catalog record. In whose name it is sent is stated by nothing, because no record says in whose name IT writes to the business's own people. Where and when it reaches them is stated by the publication policy record. What it changed is seen from it customer capability, which activity 8.1.1.2 computes. It goes out only once approved by the publication policy record. It starts when the service record is written or the it service level record is written. It reads the service and it service level records. It is held to the publication policy record. The IT agent performs it. It compiles IT service catalog."
export const e8_1_3_4: Element = {
  id: "8.1.3.4", level: 4, parent: E8_1_3,
  pcf_id: 20621,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ItServiceCatalogDocument, words: "the benefit of each IT service" }, {
    audience: proposed({ record: Service }, TEMPLATE_DRAFT),
    message: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name IT writes to the business's own people" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceCatalogDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E8_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
