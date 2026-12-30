import { E9_3_1, E9_3_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ApprovalLimitsRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10817, name: "Set and enforce approval limits"
// APQC PCF 8.0, element 10817, definition: "Implementing parameters for accounting. Apply set conditions for any approval process."
// Ours, printed from the slots below, name: "Raise each request for limits on what each person may approve"
// Ours, printed from the slots below, definition: "Raise each request for limits on what each person may approve, so that whoever asks for limits on what each person may approve gets a fair answer in time. Who asks is stated by an approval limits request that activity 9.3.1.4 raises. What is asked is stated by an approval limits request that activity 9.3.1.4 raises. What entitles them to it is stated by the policy record and the constraints record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the delegation record. It starts when the policy record is written. It reads the policy and constraints records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the request record."
export const e9_3_1_4: Element = {
  id: "9.3.1.4", level: 4, parent: E9_3_1,
  pcf_id: 10817,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Delegation, words: "limits on what each person may approve" }, {
    asker: proposed({ request: ApprovalLimitsRequest, raised_by: E9_3_1_4 }, TEMPLATE_DRAFT),
    asked: proposed({ request: ApprovalLimitsRequest, raised_by: E9_3_1_4 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Policy }, { record: Constraints }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_3_1 },
    { ref: Delegation, source: E9_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
