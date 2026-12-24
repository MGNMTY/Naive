import { E6_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, CustomerServiceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FraudCase } from "../../../../../records/types/fraud-case.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20120, name: "Investigate fraudulent claims"
// APQC PCF 8.0, element 20120, definition: "Reviewing and assessing claims that contain deliberately incorrect information or that have been submitted with the goal to deceive the system."
// Ours, printed from the slots below, name: "Investigate each issue with a warranty claim that may be false"
// Ours, printed from the slots below, definition: "Investigate each issue with a warranty claim that may be false, so that what has gone wrong with a warranty claim that may be false is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the fraud case record. Why it happened is stated by the support case record. What puts it right is stated by the approve or reject claim decision and the fraud case record. Who answers for it is stated by the decision rights record. That it is over is shown by the support case record. It starts when a period ends or a warranty claim fails a fraud rule. It reads the support case and product records. It is held to the decision rights record. The customer service agent performs it. It writes the support case record."
export const e6_5_4_5: Element = {
  id: "6.5.4.5", level: 4, parent: E6_5_4,
  pcf_id: 20120,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "a warranty claim that may be false" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: FraudCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed([{ decision: ApproveOrRejectClaimDecision }, { record: FraudCase }], TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
