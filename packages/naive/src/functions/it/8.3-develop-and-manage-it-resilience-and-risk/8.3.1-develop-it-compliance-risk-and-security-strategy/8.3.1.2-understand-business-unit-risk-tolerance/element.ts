import { E8_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItRiskToleranceDecision, RiskToleranceDecision } from "../../../../shared/owed.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 20940, name: "Understand business unit risk tolerance"
// APQC PCF 8.0, element 20940, definition: "Understand the risk tolerance levels of individual business units, given risk-return trade-offs for one or more anticipated and predictable consequences."
// Ours, printed from the slots below, name: "Gather the information about how much risk each part of the business can bear"
// Ours, printed from the slots below, definition: "Gather the information about how much risk each part of the business can bear, so that anyone who may see it can rely on what is on record about how much risk each part of the business can bear. What it says is stated by the risk tolerance decision and the risk record. Where it comes from is stated by the policy record. What it is used for is stated by the IT risk tolerance decision. That it is right is shown by nothing, because no check holds a stated tolerance against the losses a part of the business could really survive. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk record. It is held to the decision rights and delegation records. The IT agent performs it. It records the IT risk tolerance decision."
export const e8_3_1_2: Element = {
  id: "8.3.1.2", level: 4, parent: E8_3_1,
  pcf_id: 20940,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Risk, words: "how much risk each part of the business can bear" }, {
    holds: proposed([{ decision: RiskToleranceDecision }, { record: Risk }], TEMPLATE_DRAFT),
    source: proposed({ record: Policy }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no check holds a stated tolerance against the losses a part of the business could really survive" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRiskToleranceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
