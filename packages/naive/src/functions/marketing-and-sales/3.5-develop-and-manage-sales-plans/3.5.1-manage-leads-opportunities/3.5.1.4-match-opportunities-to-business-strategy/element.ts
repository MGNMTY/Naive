import { E3_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 11773, name: "Match opportunities to business strategy"
// APQC PCF 8.0, element 11773, definition: "Aligning sales leads with business objectives."
// Ours, printed from the slots below, name: "Make the assessment of an opportunity's fit with the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of an opportunity's fit with the business's goals, so that whether an opportunity's fit with the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the goal record and the segment record. The evidence is stated by the opportunity record. What was found is stated by the opportunity record. Who judges is stated by the opportunity record. What is done about it is stated by the opportunity record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity, segment and goal records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_4: Element = {
  id: "3.5.1.4", level: 4, parent: E3_5_1,
  pcf_id: 11773,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Opportunity, words: "an opportunity's fit with the business's goals" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Segment }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    found: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
