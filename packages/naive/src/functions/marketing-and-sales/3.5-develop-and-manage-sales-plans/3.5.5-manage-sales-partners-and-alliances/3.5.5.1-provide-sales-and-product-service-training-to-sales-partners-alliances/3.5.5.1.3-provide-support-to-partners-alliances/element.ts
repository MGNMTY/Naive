import { E3_5_5_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, PartnerAgreement } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { MarketingContent } from "../../../../../../records/types/marketing-content.record.ts";
import { PublicationPolicy } from "../../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20021, name: "Provide support to partners/alliances"
// APQC PCF 8.0, element 20021, definition: "Backing sales partners and strategic alliances."
// Ours, printed from the slots below, name: "Give the resources for the selling that partners do day to day"
// Ours, printed from the slots below, definition: "Give the resources for the selling that partners do day to day, so that the work of the selling that partners do day to day is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the partner agreement record and the relationship record. What is there is stated by the marketing content record. When it is needed is stated by the interaction record. Where it comes from is stated by the partner agreement record. What it costs is stated by nothing, because no record says what helping partners costs. What happens when there is not enough is stated by nothing, because no record says what happens when a partner's call for help goes unmet. It starts when a partner agreement is signed or a partner's review falls due. It reads the relationship, partner agreement and marketing content records. It is held to the publication policy record. The founder performs it. It writes the interaction record."
export const e3_5_5_1_3: Element = {
  id: "3.5.5.1.3", level: 5, parent: E3_5_5_1,
  pcf_id: 20021,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Relationship, words: "the selling that partners do day to day" }, {
    what: proposed([{ record: PartnerAgreement }, { record: Relationship }], TEMPLATE_DRAFT),
    have: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    from: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what helping partners costs" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when a partner's call for help goes unmet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
