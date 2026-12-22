// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12_4, E12_4_4, E12_4_4_1, E12_4_4_2 } from "./handles.ts";
import { E10_4_7, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E9_5_3 } from "../../finance/pcf/handles.ts";
import { E8_3_8, E8_4_3, E8_6_5, E8_7_6 } from "../../it/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ObligationTemplate, PerformanceTemplate, PlanTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BoundaryComplianceStatusComputation = owed("boundary-compliance-status", "computation", "a computation with no module yet");
const BoundaryComplianceStatus = owed("boundary-compliance-status", "record-type", "a derived record type with no module yet");
const MeetingObligation = owed("meeting-obligation", "record-type", "the function views name it; its schema is not built");
const CloseTheGapRequest = owed("close-the-gap", "request", "a request kind with no module yet", "close the gap");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FilingDue = owed("filing-due", "trigger", "a schedule with no module yet", "a filing falls due");
const MeetingObligationOccurrenceDue = owed("meeting-obligation-occurrence-due", "trigger", "a schedule with no module yet", "an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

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

// APQC PCF 8.0, element 11053, name: "Plan and initiate compliance program"
// APQC PCF 8.0, element 11053, definition: "Employing an internal system or process to identify and reduce the risk of breaching the Competition and Consumer Act 2010. Remedy any breach. Create a culture of compliance. Design compliance programs."
// Ours, printed from the slots below, name: "Make the plan for keeping what is owed to investors, lenders and agencies"
// Ours, printed from the slots below, definition: "Make the plan for keeping what is owed to investors, lenders and agencies, so that those who work on keeping what is owed to investors, lenders and agencies reach one result by a date, and each knows their part. The result it is meant to reach is stated by the obligation record. The work that gets there is stated by a request to close the gap that activity 12.4.4.1 raises. Who does each part is stated by the obligation record. By when each part is done is stated by the obligation record. The money and hours it may use are stated by nothing, because no record sets money or hours aside for this plan. What it takes for granted is stated by the risk record. Whether it is on course is seen from boundary compliance status, which activity 12.4.4.2 computes. It is approved only by the decision rights record. It starts when an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a filing falls due or a period ends. It reads the obligation, risk and boundary compliance status records. The external relationships agent performs it. It raises a request to close the gap."
export const e12_4_4_1: Element = {
  id: "12.4.4.1", level: 4, parent: E12_4_4,
  pcf_id: 11053,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Obligation, words: "keeping what is owed to investors, lenders and agencies" }, {
    result: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    work: proposed({ request: CloseTheGapRequest, raised_by: E12_4_4_1 }, TEMPLATE_DRAFT),
    who: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    dates: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money or hours aside for this plan" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Risk }, TEMPLATE_DRAFT),
    progress: proposed({ computed: BoundaryComplianceStatusComputation, from: E12_4_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CloseTheGapRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: BoundaryComplianceStatus, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify and reduce the risk of breaching the Competition and Consumer Act 2010", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11054, name: "Execute compliance program"
// APQC PCF 8.0, element 11054, definition: "Implementing the established compliance program in order to meet the government laws and regulations. Create a compliance team that scrutinizes the rules set out by government bodies such as the Securities and Exchange Commission."
// Ours, printed from the slots below, name: "Check the performance of each duty owed to an investor, lender or agency"
// Ours, printed from the slots below, definition: "Check the performance of each duty owed to an investor, lender or agency, so that where each duty owed to an investor, lender or agency falls short is seen while there is still time to act. What was expected is stated by the obligation record and the meeting obligation record. What happened is stated by the filing record and the disclosure record. How far apart the two are is boundary compliance status, which activity 12.4.4.2 computes. Why they differ is stated by nothing, because the check shows which duty is unmet and not why. What is done about it is stated by a request to close the gap that activity 12.4.4.1 raises. It starts when an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a filing falls due or a period ends. It reads the obligation, filing, meeting obligation and disclosure records. The external relationships agent performs it. It computes boundary compliance status."
export const e12_4_4_2: Element = {
  id: "12.4.4.2", level: 4, parent: E12_4_4,
  pcf_id: 11054,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("check", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Obligation, words: "each duty owed to an investor, lender or agency" }, {
    expected: proposed([{ record: Obligation }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Filing }, { record: Disclosure }], TEMPLATE_DRAFT),
    gap: proposed({ computed: BoundaryComplianceStatusComputation, from: E12_4_4_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the check shows which duty is unmet and not why" }, TEMPLATE_DRAFT),
    answer: proposed({ request: CloseTheGapRequest, raised_by: E12_4_4_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BoundaryComplianceStatus, type: "computed", place: "inside", by: BoundaryComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Filing, place: "inside" },
    { record: MeetingObligation, place: "inside" },
    { record: Disclosure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the government laws", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
