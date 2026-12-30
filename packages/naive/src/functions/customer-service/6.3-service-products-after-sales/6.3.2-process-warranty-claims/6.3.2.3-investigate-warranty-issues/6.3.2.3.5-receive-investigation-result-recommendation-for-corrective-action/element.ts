import { E6_3_2_3, E6_3_2_3_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, CorrectiveActionRequest, CustomerServiceAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ReturnAuthorisation } from "../../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../../records/types/returned-item.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20100, name: "Receive investigation result/recommendation for corrective action"
// APQC PCF 8.0, element 20100, definition: "Receiving investigative results to assess claim approval or denial. The warranty team will assess the results of the investigation and the recommendations for corrective action."
// Ours, printed from the slots below, name: "Receive the report on a fault investigated for a warranty claim"
// Ours, printed from the slots below, definition: "Receive the report on a fault investigated for a warranty claim, so that its readers know how a fault investigated for a warranty claim stands, and can trust the figures without asking again. Who reads it is stated by the decision rights record. What they decide with it is stated by the approve or reject claim decision and a corrective action request that task 6.3.2.3.5 raises. The period it covers is stated by nothing, because the result is about one claim and not a stretch of time. What it says is stated by the support case record. Its figures come from the support case record and the bug record. When it is due is stated by the support policy record. Who stands behind it is stated by nothing, because the case does not say who stands behind the result. It starts when the returned item record is written. It reads the support case, bug, return authorisation, returned item and decision record records. It is held to the support policy record. The customer service agent performs it. It writes the support case and warranty claim records. It raises a corrective action request."
export const e6_3_2_3_5: Element = {
  id: "6.3.2.3.5", level: 5, parent: E6_3_2_3,
  pcf_id: 20100,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: SupportCase, words: "a fault investigated for a warranty claim" }, {
    readers: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: ApproveOrRejectClaimDecision }, { request: CorrectiveActionRequest, raised_by: E6_3_2_3_5 }], TEMPLATE_DRAFT),
    period: proposed({ none: "the result is about one claim and not a stretch of time" }, TEMPLATE_DRAFT),
    content: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "the case does not say who stands behind the result" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
    { record: ReturnedItem, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
