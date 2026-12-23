import { E8_5_5_1, E8_5_5_1_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 20820, name: "Modify service/solution design"
// APQC PCF 8.0, element 20820, definition: "Redesign the roadmap to seek solution or service with an overall process flow and impact timeframe."
// Ours, printed from the slots below, name: "Draw up each change to the design of software already in use"
// Ours, printed from the slots below, definition: "Draw up each change to the design of software already in use, so that the design of software already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by a change request that task 8.5.5.1.2 raises. Why it is made is stated by the bug record. Whom and what it touches is stated by the configuration item record and the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the change request record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the bug, product and configuration item records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_2: Element = {
  id: "8.5.5.1.2", level: 5, parent: E8_5_5_1,
  pcf_id: 20820,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "the design of software already in use" }, {
    from_to: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_2 }, TEMPLATE_DRAFT),
    reason: proposed({ record: Bug }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ConfigurationItem }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to seek solution or service with an overall process flow and impact timeframe", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
