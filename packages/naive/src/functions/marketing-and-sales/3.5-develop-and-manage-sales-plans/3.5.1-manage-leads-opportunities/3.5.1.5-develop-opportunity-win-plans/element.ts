import { E3_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 18116, name: "Develop opportunity win plans"
// APQC PCF 8.0, element 18116, definition: "Creating plans about how to close leads and win sales opportunities."
// Ours, printed from the slots below, name: "Develop the plan for winning each sale"
// Ours, printed from the slots below, definition: "Develop the plan for winning each sale, so that those who work on winning each sale reach one result by a date, and each knows their part. The result it is meant to reach is stated by the opportunity record. The work that gets there is stated by the opportunity record. Who does each part is stated by the opportunity record. By when each part is done is stated by the opportunity record. The money and hours it may use are stated by nothing, because no record says how much time or money one sale may take to win. What it takes for granted is stated by the competitor record and the stakeholder profile record. Whether it is on course is seen from the interaction record. It is approved only by the decision rights record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity, stakeholder profile, product and competitor records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_5: Element = {
  id: "3.5.1.5", level: 4, parent: E3_5_1,
  pcf_id: 18116,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Opportunity, words: "winning each sale" }, {
    result: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    work: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    who: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    dates: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says how much time or money one sale may take to win" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Competitor }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
