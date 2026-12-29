import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E3_2, E3_2_7_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CustomerMeasures, LoyaltyPerformance, LoyaltyPerformanceComputation, MarketingAndSalesAgent, RecordObligationRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { LoyaltyEntry } from "../../../../records/types/loyalty-entry.record.ts";
import { LoyaltyProgram } from "../../../../records/types/loyalty-program.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";

const RepeatCustomersCrossedLine = owed("repeat-customers-crossed-line", "trigger", "an event with no module yet", "repeat customers cross a line the founder set");
const LoyaltyProgramReviewDue = owed("loyalty-program-review-due", "trigger", "a schedule with no module yet", "the loyalty program's review falls due");

// APQC PCF 8.0, element 18924, name: "Design and manage customer loyalty program"
// APQC PCF 8.0, element 18924, definition: "Creating and managing a customer loyalty program. The loyalty program is a key part of marketing, with an elaborate strategy and process for acquiring, retaining, and engaging with members. Members are engaged and acquainted to the loyalty program, thus growing relationship and adding value through the program."
// Ours, printed from the slots below, name: "Design and manage the program for customer loyalty"
// Ours, printed from the slots below, definition: "Design and manage the program for customer loyalty, so that the separate work on customer loyalty adds up to one lasting benefit. The benefit it serves is stated by the loyalty program record. The work it holds together is stated by the loyalty program record. Who takes part is stated by the loyalty program record and the customer account record. The rules it runs by are stated by the loyalty program record. The money it may use is stated by the loyalty program record. Whether the benefit comes is seen from loyalty performance, which activity 3.2.7.4 computes. It is changed or ended only by the decision rights record. It starts when repeat customers cross a line the founder set or the loyalty program's review falls due. It reads the customer account, relationship, sales order, segment, obligation, customer measures, money summary, channel and survey response records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the loyalty program, customer account, interaction, campaign, decision record, loyalty entry, consent, relationship and ranking records. It raises a compliance obligation request. It computes loyalty performance."
export const e3_2_7: Element = {
  id: "3.2.7", level: 3, parent: E3_2,
  pcf_id: 18924,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("design and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: LoyaltyProgram, words: "customer loyalty" }, {
    benefit: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    work: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    members: proposed([{ record: LoyaltyProgram }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    rules: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    cost: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    progress: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LoyaltyProgram, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Campaign, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: LoyaltyPerformance, type: "computed", place: "inside", by: LoyaltyPerformanceComputation },
    { record: RecordObligationRequest, type: "stored", place: "inside" },
    { record: LoyaltyEntry, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Channel, place: "inside" },
    { record: SurveyResponse, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RepeatCustomersCrossedLine },
    { kind: "schedule", ref: LoyaltyProgramReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
