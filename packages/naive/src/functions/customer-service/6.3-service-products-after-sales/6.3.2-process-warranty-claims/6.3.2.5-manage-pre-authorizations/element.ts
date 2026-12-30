import { E6_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20102, name: "Manage pre-authorizations"
// APQC PCF 8.0, element 20102, definition: "Authorizing claims prior to submittal."
// Ours, printed from the slots below, name: "Manage each request for approval before warranty work is done and claimed"
// Ours, printed from the slots below, definition: "Manage each request for approval before warranty work is done and claimed, so that whoever asks for approval before warranty work is done and claimed gets a fair answer in time. Who asks is stated by the support case record. What is asked is stated by the support case record. What entitles them to it is stated by the support policy record. Who may answer it is stated by the support policy record and the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy and decision record records. It is held to the support policy record. The customer service agent performs it. It writes the support case and warranty claim records."
export const e6_3_2_5: Element = {
  id: "6.3.2.5", level: 4, parent: E6_3_2,
  pcf_id: 20102,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: SupportPolicy, words: "approval before warranty work is done and claimed" }, {
    asker: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answered_by: proposed([{ record: SupportPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SupportCase, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
