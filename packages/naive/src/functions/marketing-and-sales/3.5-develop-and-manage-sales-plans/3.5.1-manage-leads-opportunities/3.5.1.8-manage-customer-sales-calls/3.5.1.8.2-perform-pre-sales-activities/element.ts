import { E3_5_1_8 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10191, name: "Perform pre-sales activities"
// APQC PCF 8.0, element 10191, definition: "Capitalizing on sales calls by pitching on bids and closing deals. Outline the nature and scope of the work, draft agreement terms, prepare proposals and agreements, and propose timelines and prices."
// Ours, printed from the slots below, name: "Draft the agreement on the work, dates and price of a possible sale"
// Ours, printed from the slots below, definition: "Draft the agreement on the work, dates and price of a possible sale, so that each side knows what it promised about the work, dates and price of a possible sale, and can hold the other to it. Who is bound is stated by the opportunity record. What each side must do is stated by the interaction record and the product record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by nothing, because no record holds the dates of a deal until it is quoted. Whether it is kept is seen from nothing, because a draft binds no one yet, so there is nothing to keep. What follows when it is not kept is stated by nothing, because a draft binds no one yet, so nothing follows. It starts when the relationship record is written. It reads the opportunity, stakeholder profile and product records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the interaction record."
export const e3_5_1_8_2: Element = {
  id: "3.5.1.8.2", level: 5, parent: E3_5_1_8,
  pcf_id: 10191,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Opportunity, words: "the work, dates and price of a possible sale" }, {
    parties: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    promises: proposed([{ record: Interaction }, { record: Product }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ none: "no record holds the dates of a deal until it is quoted" }, TEMPLATE_DRAFT),
    kept: proposed({ none: "a draft binds no one yet, so there is nothing to keep" }, TEMPLATE_DRAFT),
    broken: proposed({ none: "a draft binds no one yet, so nothing follows" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
