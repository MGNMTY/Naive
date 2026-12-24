import { E10_1_4, E10_1_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, EquipmentMoved, ShipEquipmentRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";

// APQC PCF 8.0, element 10966, name: "Relocate material and tools"
// APQC PCF 8.0, element 10966, definition: "Relocating the tools and raw materials. Shift raw or finished material and machines of company from one place to another place according to changes in business requirements."
// Ours, printed from the slots below, name: "Make each change to where equipment and materials are kept"
// Ours, printed from the slots below, definition: "Make each change to where equipment and materials are kept, so that where equipment and materials are kept is altered on purpose, and what depended on the old way still works. What is altered is stated by the fixed asset record. Why it is made is stated by nothing, because the register says where an item is, and not why it was moved. Whom and what it touches is stated by the fixed asset record and a request to ship equipment that activity 10.1.4.2 raises. What could go wrong is stated by nothing, because no record says what could go wrong when an item moves. How it is undone is stated by nothing, because the register says where an item is now, and not where it was before. It is approved only by the decision rights record. That it took hold is shown by the fixed asset record. It starts when equipment moves. It reads the fixed asset record. It is held to the decision rights record and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the fixed asset record. It raises a request to ship equipment."
export const e10_1_4_2: Element = {
  id: "10.1.4.2", level: 4, parent: E10_1_4,
  pcf_id: 10966,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: FixedAsset, words: "where equipment and materials are kept" }, {
    from_to: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    reason: proposed({ none: "the register says where an item is, and not why it was moved" }, TEMPLATE_DRAFT),
    touches: proposed([{ record: FixedAsset }, { request: ShipEquipmentRequest, raised_by: E10_1_4_2 }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when an item moves" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the register says where an item is now, and not where it was before" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: ShipEquipmentRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: EquipmentMoved }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
