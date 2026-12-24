import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalProgramVarianceComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_1 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10232, name: "Define capital expense policies"
// APQC PCF 8.0, element 10232, definition: "Designing rules and regulations pertaining to the expenditure incurred in acquiring or upgrading the existing stock of manufacturing capital."
// Ours, printed from the slots below, name: "Define the policy on spending on the equipment and buildings used to make products"
// Ours, printed from the slots below, definition: "Define the policy on spending on the equipment and buildings used to make products, so that every case of spending on the equipment and buildings used to make products is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the budget record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from capital program variance, which activity 10.2.1.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the budget and fixed asset records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_1_1_4: Element = {
  id: "4.1.1.4", level: 4, parent: E4_1_1,
  pcf_id: 10232,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: FixedAsset, words: "spending on the equipment and buildings used to make products" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Policy }, { record: Budget }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: CapitalProgramVarianceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
