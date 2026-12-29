import { E9_2_1, E9_2_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccountStatusRequest, CreditDecision, CreditPolicyControl, FinanceAgent, Receivables } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10793, name: "Reinstate or suspend accounts based on credit policies"
// APQC PCF 8.0, element 10793, definition: "Closing or restarting accounts according to changes made in credit policies."
// Ours, printed from the slots below, name: "Raise each request for a customer's credit account to be suspended or opened again"
// Ours, printed from the slots below, definition: "Raise each request for a customer's credit account to be suspended or opened again, so that whoever asks for a customer's credit account to be suspended or opened again gets a fair answer in time. Who asks is stated by an account status request that activity 9.2.1.7 raises. What is asked is stated by an account status request that activity 9.2.1.7 raises. What entitles them to it is stated by the credit decision and the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the customer account record. It starts when the credit decision is taken. It reads the credit, receivables and customer account records. It is held to the credit policy record. The finance agent performs it. It raises an account status request."
export const e9_2_1_7: Element = {
  id: "9.2.1.7", level: 4, parent: E9_2_1,
  pcf_id: 10793,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: CustomerAccount, words: "a customer's credit account to be suspended or opened again" }, {
    asker: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AccountStatusRequest, raised_by: E9_2_1_7 }, TEMPLATE_DRAFT),
    entitled: proposed([{ decision: CreditDecision }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AccountStatusRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CreditDecision, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CreditPolicyControl, source: E9_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
