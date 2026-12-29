import { E3_5_5, E3_5_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, MarketingContent, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PartnerCourse } from "../../../../../records/types/partner-course.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10211, name: "Provide sales and product/service training to sales partners/alliances"
// APQC PCF 8.0, element 10211, definition: "Imparting guidance and instruction to sales partners/alliances concerning products/services. Distribute literature about the organization's products/services. Conduct workshops. Disseminate useful media content to engage and enlighten partners. Create communities through group engagements."
// Ours, printed from the slots below, name: "Give the training in selling the business's products as a partner"
// Ours, printed from the slots below, definition: "Give the training in selling the business's products as a partner, so that people can do what selling the business's products as a partner asks of them, and not only recall it. What people cannot do yet is stated by nothing, because no record says what a partner cannot do yet. Who is trained is stated by the relationship record and the contract record. What they learn is stated by the marketing content record. When it happens, and who gives it, is stated by the interaction record. That they can do it now is shown by partner results, which activity 3.5.5.3 computes. It starts when a contract with a partner is signed or a partner's review falls due. It reads the contract, relationship and marketing content records. It is held to the publication policy record. The founder performs it. It writes the interaction and partner course records."
export const e3_5_5_1: Element = {
  id: "3.5.5.1", level: 4, parent: E3_5_5,
  pcf_id: 10211,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Relationship, words: "selling the business's products as a partner" }, {
    gap: proposed({ none: "no record says what a partner cannot do yet" }, TEMPLATE_DRAFT),
    who: proposed([{ record: Relationship }, { record: Contract }], TEMPLATE_DRAFT),
    content: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    worked: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Interaction, type: "stored", place: "inside" },
    { record: PartnerCourse, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
