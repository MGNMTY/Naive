import { E3_5_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, MarketingContent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { PublicAssets } from "../../../../../records/types/public-assets.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../../../records/types/publish-terms.record.ts";

export const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 18641, name: "Provide marketing materials to sales partners/alliances"
// APQC PCF 8.0, element 18641, definition: "Distributing marketing materials and sales brochures to entities that the company partners with."
// Ours, printed from the slots below, name: "Send the resources for partners' own marketing"
// Ours, printed from the slots below, definition: "Send the resources for partners' own marketing, so that the work of partners' own marketing is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the contract record. What is there is stated by the marketing content record. When it is needed is stated by nothing, because no record says when a partner needs its material. Where it comes from is stated by the marketing content record. What it costs is stated by nothing, because no record says what making material for partners costs. What happens when there is not enough is stated by nothing, because no record says what a partner uses when there is no approved material. It starts when a contract with a partner is signed or a partner's review falls due. It reads the marketing content, publish terms, contract, relationship, partner and public assets records. It is held to the publication policy record. The founder performs it. It writes the interaction and relationship records."
export const e3_5_5_2: Element = {
  id: "3.5.5.2", level: 4, parent: E3_5_5,
  pcf_id: 18641,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: MarketingContent, words: "partners' own marketing" }, {
    what: proposed({ record: Contract }, TEMPLATE_DRAFT),
    have: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a partner needs its material" }, TEMPLATE_DRAFT),
    from: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what making material for partners costs" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what a partner uses when there is no approved material" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingContent, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: Contract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Partner, place: "inside" },
    { record: PublicAssets, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
