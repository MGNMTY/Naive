import { E12_4_4, E12_4_4_1, E12_4_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BoundaryComplianceStatus, BoundaryComplianceStatusComputation, CloseTheGapRequest, ExternalRelationshipsAgent, MeetingObligation } from "../../../../shared/owed.ts";
import { Disclosure } from "../../../../../records/types/disclosure.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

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
