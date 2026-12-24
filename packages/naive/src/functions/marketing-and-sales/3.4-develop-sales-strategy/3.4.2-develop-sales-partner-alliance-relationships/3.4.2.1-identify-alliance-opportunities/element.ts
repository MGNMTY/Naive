import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10138, name: "Identify alliance opportunities"
// APQC PCF 8.0, element 10138, definition: "Identifying collaboration opportunities for selling, marketing, and distributing the organization's products/services. Determine any scope for partnering with other economic agents, with synergies for the marketing, sales, and/or distribution of the organization's products/services. Identify alliance opportunities that target customer segments who would be interested."
// Ours, printed from the slots below, name: "Find each idea for selling together with another company"
// Ours, printed from the slots below, definition: "Find each idea for selling together with another company, so that a good idea for selling together with another company is not lost, and a weak one is dropped early. The thing itself is stated by the relationship record. Who had it is stated by nothing, because no record says who thought of the partner. The need it would meet is stated by the segment record and the channel record. What it could be worth is stated by the segment record. The cheapest way to find out is stated by nothing, because no record says how a partnership is tried out before it is agreed. Whether it is taken up, kept or dropped is stated by the relationship record. It starts when a partner channel is selected or a major customer is named. It reads the channel, segment, product, competitor and relationship records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the relationship record."
export const e3_4_2_1: Element = {
  id: "3.4.2.1", level: 4, parent: E3_4_2,
  pcf_id: 10138,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Relationship, words: "selling together with another company" }, {
    what: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who thought of the partner" }, TEMPLATE_DRAFT),
    need: proposed([{ record: Segment }, { record: Channel }], TEMPLATE_DRAFT),
    worth: proposed({ record: Segment }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a partnership is tried out before it is agreed" }, TEMPLATE_DRAFT),
    fate: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
