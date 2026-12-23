import { E9_7_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10886, name: "Establish and publish treasury policies"
// APQC PCF 8.0, element 10886, definition: "Creating and providing investment regulations for the organization. Establish policies and procedures for investments to optimize liquidity in treasury operations. Create a written copy of it."
// Ours, printed from the slots below, name: "Set and share the policy on how cash is held, moved and invested"
// Ours, printed from the slots below, definition: "Set and share the policy on how cash is held, moved and invested, so that every case of how cash is held, moved and invested is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the policy, risk and obligation records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_2: Element = {
  id: "9.7.1.2", level: 4, parent: E9_7_1,
  pcf_id: 10886,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: MoneyAccount, words: "how cash is held, moved and invested" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_1 },
    { ref: Delegation, source: E9_7_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for investments to optimize liquidity in treasury operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
