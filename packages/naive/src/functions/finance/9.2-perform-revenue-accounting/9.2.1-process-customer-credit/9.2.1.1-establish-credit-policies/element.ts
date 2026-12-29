import { E9_2_1, E9_2_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10789, name: "Establish credit policies"
// APQC PCF 8.0, element 10789, definition: "Creating guidelines for providing advances. Set up credit standards, credit terms, and collection policies."
// Ours, printed from the slots below, name: "Write the policy on letting customers pay later"
// Ours, printed from the slots below, definition: "Write the policy on letting customers pay later, so that every case of letting customers pay later is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from receivables, which activity 9.2.3.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a new customer asks for terms or a scheduled credit review falls due. It reads the receivables record. It is held to the credit policy and decision rights records. The finance agent performs it. It writes the policy record."
export const e9_2_1_1: Element = {
  id: "9.2.1.1", level: 4, parent: E9_2_1,
  pcf_id: 10789,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: CustomerAccount, words: "letting customers pay later" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Receivables, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
