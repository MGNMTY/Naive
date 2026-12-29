import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AllianceProgramDecision, MarketingAndSalesAgent, TradeCalendarDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";

export const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const PartnerChannelSelected = owed("partner-channel-selected", "trigger", "an event with no module yet", "a partner channel is selected");
const MajorCustomerNamed = owed("major-customer-named", "trigger", "an event with no module yet", "a major customer is named");

// APQC PCF 8.0, element 10130, name: "Develop sales partner/alliance relationships"
// APQC PCF 8.0, element 10130, definition: "Cultivating an alliance of partners by identifying, analyzing, negotiating, and managing partnerships with other economic agents."
// Ours, printed from the slots below, name: "Build the relationship with new sales partners and major resellers"
// Ours, printed from the slots below, definition: "Build the relationship with new sales partners and major resellers, so that new sales partners and major resellers and the business both keep getting what they stay for. The other side is stated by the relationship record and the customer account record. What the business gets from it is stated by the contract record. What the business owes them is stated by the contract record and the alliance program decision. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record and the customer account record. It starts when a partner channel is selected or a major customer is named. It reads the channel, segment, relationship, product, competitor, obligation, risk, budget, partner, customer, sales order and contract records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the contract, relationship, customer account, campaign, decision record, meeting and interaction records. It records the alliance program decision. It compiles trade calendar."
export const e3_4_2: Element = {
  id: "3.4.2", level: 3, parent: E3_4,
  pcf_id: 10130,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "new sales partners and major resellers" }, {
    party: proposed([{ record: Relationship }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    gives: proposed({ record: Contract }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Contract }, { decision: AllianceProgramDecision }], TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed([{ record: Relationship }, { record: CustomerAccount }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Contract, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Campaign, type: "stored", place: "inside" },
    { record: AllianceProgramDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: TradeCalendarDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Partner, place: "inside" },
    { record: Customer, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Contract, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PartnerChannelSelected },
    { kind: "event", ref: MajorCustomerNamed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
