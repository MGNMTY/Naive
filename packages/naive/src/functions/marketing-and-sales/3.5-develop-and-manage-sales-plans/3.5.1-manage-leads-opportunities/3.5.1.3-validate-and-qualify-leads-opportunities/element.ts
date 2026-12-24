import { E3_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 18115, name: "Validate and qualify leads/opportunities"
// APQC PCF 8.0, element 18115, definition: "Reviewing the set of potential customers and sales opportunities. Approve the leads that meet company requirements on new businesses."
// Ours, printed from the slots below, name: "Make the assessment of a lead's chance of becoming a sale"
// Ours, printed from the slots below, definition: "Make the assessment of a lead's chance of becoming a sale, so that whether a lead's chance of becoming a sale is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the stakeholder profile record and the segment record. The evidence is stated by the interaction record and the opportunity record. What was found is stated by the opportunity record. Who judges is stated by the opportunity record. What is done about it is stated by the opportunity record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity, stakeholder profile and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_3: Element = {
  id: "3.5.1.3", level: 4, parent: E3_5_1,
  pcf_id: 18115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Opportunity, words: "a lead's chance of becoming a sale" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed([{ record: StakeholderProfile }, { record: Segment }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    found: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
