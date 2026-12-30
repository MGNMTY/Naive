import { E3_2_2_4, E3_3_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BrandPerformanceComputation, Founder } from "../../../../shared/owed.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 16627, name: "Monitor and respond to social media activity"
// APQC PCF 8.0, element 16627, definition: "Following postings on social media to promote offerings, raise brand awareness, interact with customers, increase customer engagement and brand loyalty, respond to queries, gauge sentiment regarding company's products or services, and to derive customer insight."
// Ours, printed from the slots below, name: "Watch and answer the feedback on the business on social media"
// Ours, printed from the slots below, definition: "Watch and answer the feedback on the business on social media, so that what people think of the business on social media changes what the business does next. Who gave it is stated by the interaction record. What it is about is stated by the interaction record. What they said is stated by the interaction record. What it adds up to is stated by brand performance, which activity 3.2.2.4 computes. What was done with it is stated by the interaction record. It starts when feedback arrives, a post arrives or a period's site data arrives. It reads the interaction record. It is held to the publication policy and consent records. The founder performs it. It writes the interaction record."
export const e3_3_6_1: Element = {
  id: "3.3.6.1", level: 4, parent: E3_3_6,
  pcf_id: 16627,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("watch and answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Interaction, words: "the business on social media" }, {
    from: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    about: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    says: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    means: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Interaction, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_3_6 },
    { ref: Consent, source: E3_3_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
