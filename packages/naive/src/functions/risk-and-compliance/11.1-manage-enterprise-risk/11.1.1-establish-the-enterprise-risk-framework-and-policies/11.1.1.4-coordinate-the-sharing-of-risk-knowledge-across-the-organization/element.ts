import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_1, E11_1_1_4 } from "../../../handles.ts";
import { AdoptRiskPolicyRequest, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 16443, name: "Coordinate the sharing of risk knowledge across the organization"
// APQC PCF 8.0, element 16443, definition: "Communicating the knowledge about risk within the organization. Identify operational risks. Share risk information within the organization."
// Ours, printed from the slots below, name: "Share the communication about the risk policy each function must take up"
// Ours, printed from the slots below, definition: "Share the communication about the risk policy each function must take up, so that the people the risk policy each function must take up matters to know what they need to know, in time to use it. Whom it is for is stated by a request to adopt risk policy that activity 11.1.1.4 raises. What it says is stated by the policy record. In whose name it is sent is stated by the policy record. Where and when it reaches them is stated by a request to adopt risk policy that activity 11.1.1.4 raises. What it changed is seen from a request to adopt risk policy that activity 11.1.1.4 raises. It goes out only once approved by the decision rights record. It starts when the policy record is written. It reads the policy record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the request record. It raises a request to adopt risk policy."
export const e11_1_1_4: Element = {
  id: "11.1.1.4", level: 4, parent: E11_1_1,
  pcf_id: 16443,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Policy, words: "the risk policy each function must take up" }, {
    audience: proposed({ request: AdoptRiskPolicyRequest, raised_by: E11_1_1_4 }, TEMPLATE_DRAFT),
    message: proposed({ record: Policy }, TEMPLATE_DRAFT),
    sender: proposed({ record: Policy }, TEMPLATE_DRAFT),
    channel: proposed({ request: AdoptRiskPolicyRequest, raised_by: E11_1_1_4 }, TEMPLATE_DRAFT),
    effect: proposed({ request: AdoptRiskPolicyRequest, raised_by: E11_1_1_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AdoptRiskPolicyRequest, type: "stored", place: "inside" }, { record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
