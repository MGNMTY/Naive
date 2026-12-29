import { BUSINESS } from "../../../../core/element-id.ts";
import { E6_2_1 } from "../../../customer-service/handles.ts";
import { E7_2, E7_2_3, E7_2_4, E7_2_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ChannelYield, ChannelYieldComputation, HumanCapitalAgent, NoContactDetailsInAnyRecordControl, RecruitmentVendorRequest, StakeholderProfile } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Consent } from "../../../../records/types/consent.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { JobRequisition } from "../../../../records/types/job-requisition.record.ts";
import { RecruitingEvent } from "../../../../records/types/recruiting-event.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";

const JobRequisitionApproved = owed("job-requisition-approved", "trigger", "an event with no module yet", "a job requisition is approved");
const CofounderSought = owed("cofounder-sought", "trigger", "an event with no module yet", "the founder seeks a cofounder");

// APQC PCF 8.0, element 10440, name: "Recruit/Source candidates"
// APQC PCF 8.0, element 10440, definition: "Recruiting new candidates for deployment across various functional areas inside the organization. Select methods for sourcing new employees. Manage relationships with third-party agencies. Stage recruitment fairs and drives. Manage employee referral programs."
// Ours, printed from the slots below, name: "Start and keep up the relationship with people who could fill an open role"
// Ours, printed from the slots below, definition: "Start and keep up the relationship with people who could fill an open role, so that people who could fill an open role and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by nothing, because no record says what the business owes a person it has not made an offer to. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from the relationship record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the job requisition, stakeholder profile, party, marketing brand and budget records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It writes the relationship, job requisition, recruiting event and consent records. It raises a recruitment vendor request. It computes channel yield."
export const e7_2_2: Element = {
  id: "7.2.2", level: 3, parent: E7_2,
  pcf_id: 10440,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("start and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "people who could fill an open role" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business owes a person it has not made an offer to" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: ChannelYield, type: "computed", place: "inside", by: ChannelYieldComputation },
    { record: RecruitmentVendorRequest, type: "stored", place: "inside" },
    { record: RecruitingEvent, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Party, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: NoContactDetailsInAnyRecordControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: JobRequisitionApproved },
    { kind: "event", ref: CofounderSought },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E7_2_3,"kind":"input"},{"to":E7_2_5,"kind":"input"},{"to":E5_4_2,"kind":"mechanism"},{"to":E7_2_4,"kind":"input"},{"to":E6_2_1,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
