import { E3_5_1, E3_5_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, Pipeline, PipelineComputation, SalesResourceAllocationDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";

// APQC PCF 8.0, element 20011, name: "Manage opportunity pipeline"
// APQC PCF 8.0, element 20011, definition: "Overseeing and planning the acquisition of new customers."
// Ours, printed from the slots below, name: "Manage the portfolio of open sales opportunities"
// Ours, printed from the slots below, definition: "Manage the portfolio of open sales opportunities, so that money and time go to the open sales opportunities that serve the business best, and stop going to the rest. What is in it is stated by the opportunity record. Each is judged by the opportunity record. How much each one gets is stated by the sales resource allocation decision. How the whole is balanced is stated by pipeline, which activity 3.5.1.6 computes. What leaves it, and why, is stated by the opportunity record. Who decides is stated by the decision rights record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record. It computes pipeline."
export const e3_5_1_6: Element = {
  id: "3.5.1.6", level: 4, parent: E3_5_1,
  pcf_id: 20011,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Opportunity, words: "open sales opportunities" }, {
    members: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    judged_by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    share: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    balance: proposed({ computed: PipelineComputation, from: E3_5_1_6 }, TEMPLATE_DRAFT),
    dropped: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Opportunity, type: "stored", place: "inside" },
    { record: Pipeline, type: "computed", place: "inside", by: PipelineComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
