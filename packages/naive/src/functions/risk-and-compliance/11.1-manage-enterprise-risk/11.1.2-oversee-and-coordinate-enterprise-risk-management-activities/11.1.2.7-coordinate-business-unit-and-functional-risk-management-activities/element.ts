import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_7 } from "../../../handles.ts";
import { ReviewFunctionRisksRequest, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16452, name: "Coordinate business unit and functional risk management activities"
// APQC PCF 8.0, element 16452, definition: "Coordinating risk management activities to improve opportunities and lessen threats. Specify the organization's objectives. Assign resources to project objectives."
// Ours, printed from the slots below, name: "Send each request for a function to review its own risks"
// Ours, printed from the slots below, definition: "Send each request for a function to review its own risks, so that whoever asks for a function to review its own risks gets a fair answer in time. Who asks is stated by a request to review function risks that activity 11.1.2.7 raises. What is asked is stated by a request to review function risks that activity 11.1.2.7 raises. What entitles them to it is stated by the policy record. Who may answer it is stated by the risk record. By when it is answered is stated by nothing, because a request holds the date it was raised and no date for its answer. The answer, and why, is stated by the risk record. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the request record. It raises a request to review function risks."
export const e11_1_2_7: Element = {
  id: "11.1.2.7", level: 4, parent: E11_1_2,
  pcf_id: 16452,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ReviewFunctionRisksRequest, words: "a function to review its own risks" }, {
    asker: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
    asked: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Risk }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request holds the date it was raised and no date for its answer" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ReviewFunctionRisksRequest, type: "stored", place: "inside" }, { record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
