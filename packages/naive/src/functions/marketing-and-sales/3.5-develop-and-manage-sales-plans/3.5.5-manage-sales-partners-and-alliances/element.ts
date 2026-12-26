import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_10, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9_1_2, E9_1_5 } from "../../../finance/handles.ts";
import { E3_3_3, E3_5, E3_5_5_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MarketingContent, PartnerResults, PartnerResultsComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { PartnerCourse } from "../../../../records/types/partner-course.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PublicAssets } from "../../../../records/types/public-assets.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../../records/types/publish-terms.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const PartnerAgreementSigned = owed("partner-agreement-signed", "trigger", "an event with no module yet", "a partner agreement is signed");
const PartnerReviewDue = owed("partner-review-due", "trigger", "a schedule with no module yet", "a partner's review falls due");

// APQC PCF 8.0, element 10187, name: "Manage sales partners and alliances"
// APQC PCF 8.0, element 10187, definition: "Managing the organization's partners and alliances, with the objective of maximizing revenue. Train partners regarding the organization's portfolio of products/services. Craft sales forecasts. Examine their performance. Manage all data held by the organization on these partners."
// Ours, printed from the slots below, name: "Manage the relationship with companies that already sell for the business"
// Ours, printed from the slots below, definition: "Manage the relationship with companies that already sell for the business, so that companies that already sell for the business and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the sales order record and partner results, which activity 3.5.5.3 computes. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the interaction record. How it stands now is seen from partner results, which activity 3.5.5.3 computes and the relationship record. It starts when a partner agreement is signed or a partner's review falls due. It reads the contract, relationship, marketing content, publish terms, opportunity, sales order, partner, contract and public assets records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the relationship, interaction, decision record, partner course and contract records. It computes partner results."
export const e3_5_5: Element = {
  id: "3.5.5", level: 3, parent: E3_5,
  pcf_id: 10187,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "companies that already sell for the business" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed([{ record: SalesOrder }, { computed: PartnerResultsComputation, from: E3_5_5_3 }], TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed([{ computed: PartnerResultsComputation, from: E3_5_5_3 }, { record: Relationship }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: PartnerResults, type: "computed", place: "inside", by: PartnerResultsComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: PartnerCourse, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Partner, place: "inside" },
    { record: Contract, place: "inside" },
    { record: PublicAssets, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PartnerAgreementSigned },
    { kind: "schedule", ref: PartnerReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
