import { E8_7_4, E8_7_4_3, E8_7_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAsked, InfrastructureCapacity, InfrastructureCapacityComputation, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20892, name: "Plan IT infrastructure change"
// APQC PCF 8.0, element 20892, definition: "Identify the gaps and needs of existing IT infrastructure. Plan and develop strategies to upgrade/replace existing IT infrastructure."
// Ours, printed from the slots below, name: "Plan each change to the IT infrastructure"
// Ours, printed from the slots below, definition: "Plan each change to the IT infrastructure, so that the IT infrastructure is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that activity 8.7.4.4 raises. Why it is made is stated by infrastructure capacity, which activity 8.7.4.3 computes. Whom and what it touches is stated by the configuration item record and the fixed asset record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the configuration item record. It starts when the infrastructure capacity record is written, the requirement record is written or the decision record record is written. It reads the infrastructure capacity, configuration item, fixed asset, requirement and decision record records. It is held to the decision rights record. The IT agent performs it. It writes the change request and request records. It raises a change request."
export const e8_7_4_4: Element = {
  id: "8.7.4.4", level: 4, parent: E8_7_4,
  pcf_id: 20892,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: ConfigurationItem, words: "the IT infrastructure" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
    reason: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ConfigurationItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeAsked, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InfrastructureCapacity, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
