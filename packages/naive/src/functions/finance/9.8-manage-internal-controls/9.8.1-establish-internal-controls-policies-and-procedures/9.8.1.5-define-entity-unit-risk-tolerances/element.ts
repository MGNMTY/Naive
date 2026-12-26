import { E9_8_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11251, name: "Define entity/unit risk tolerances"
// APQC PCF 8.0, element 11251, definition: "Outlining the risk tolerance levels of individual units, as well as the organization as a whole. Determine the specific maximum risk to take in quantitative terms for each relevant risk subcategory, including strategic, operational, financial, and compliance risks."
// Ours, printed from the slots below, name: "Propose the policy on how much risk each part of the business may take"
// Ours, printed from the slots below, definition: "Propose the policy on how much risk each part of the business may take, so that every case of how much risk each part of the business may take is decided the same way, without asking each time. The rules are stated by a request to set process objectives, risks and risk tolerances that activity 9.8.1.5 raises and the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the risk tolerance decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the risk record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the risk record. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to set process objectives, risks and risk tolerances."
export const e9_8_1_5: Element = {
  id: "9.8.1.5", level: 4, parent: E9_8_1,
  pcf_id: 11251,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Risk, words: "how much risk each part of the business may take" }, {
    rules: proposed([{ record: Request }, { record: Policy }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: Risk }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: Request, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
