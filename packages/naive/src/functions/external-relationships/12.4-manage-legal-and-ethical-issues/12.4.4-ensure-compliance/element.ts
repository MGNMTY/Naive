import { E10_4_7, E10_4_8 } from "../../../assets/handles.ts";
import { E12_4, E12_4_4, E12_4_4_2 } from "../../handles.ts";
import { E9_5_3 } from "../../../finance/handles.ts";
import { E8_3_8, E8_4_3, E8_6_5, E8_7_6 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { BoundaryComplianceStatus, BoundaryComplianceStatusComputation, CloseTheGapRequest, ExternalRelationshipsAgent, MeetingObligation, MeetingObligationOccurrenceDue, PeriodEnded } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Disclosure } from "../../../../records/types/disclosure.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const FilingDue = owed("filing-due", "trigger", "a schedule with no module yet", "a filing falls due");

// APQC PCF 8.0, element 11047, name: "Ensure compliance"
// APQC PCF 8.0, element 11047, definition: "Ensuring the organization's compliance position. Validate compliance with different statutes, regulatory directions, and legal principles (using Establish compliance framework and policies [17468]). Coordinate with compliance and risk management personnel."
// Ours, printed from the slots below, name: "Keep the obligations on dealings with investors, lenders and agencies"
// Ours, printed from the slots below, definition: "Keep the obligations on dealings with investors, lenders and agencies, so that the business does what it must about dealings with investors, lenders and agencies, and can show that it did. What must or must not be done is stated by the obligation record and the meeting obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and the meeting obligation record. That it was kept is shown by boundary compliance status, which activity 12.4.4.2 computes, the filing record and the disclosure record. What follows when it is not kept is stated by the obligation record and a request to close the gap that process 12.4.4 raises. It starts when an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a filing falls due or a period ends. It reads the obligation, filing, meeting obligation, disclosure and risk records. The external relationships agent performs it. It raises a request to close the gap. It computes boundary compliance status."
export const e12_4_4: Element = {
  id: "12.4.4", level: 3, parent: E12_4,
  pcf_id: 11047,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "dealings with investors, lenders and agencies" }, {
    says: proposed([{ record: Obligation }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    shown: proposed([{ computed: BoundaryComplianceStatusComputation, from: E12_4_4_2 }, { record: Filing }, { record: Disclosure }], TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { request: CloseTheGapRequest, raised_by: E12_4_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BoundaryComplianceStatus, type: "computed", place: "inside", by: BoundaryComplianceStatusComputation },
    { record: CloseTheGapRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Filing, place: "inside" },
    { record: MeetingObligation, place: "inside" },
    { record: Disclosure, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: MeetingObligationOccurrenceDue },
    { kind: "schedule", ref: FilingDue },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_4_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_5_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
