import { E10_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, MonthlyReviewDue, PersonLeft, PersonMoved } from "../../../../shared/owed.ts";
import { AccessGrant } from "../../../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10965, name: "Relocate people"
// APQC PCF 8.0, element 10965, definition: "Shifting staff or employees from one place to another place according to changes in business requirements."
// Ours, printed from the slots below, name: "Make each change to where a person works and which items they hold"
// Ours, printed from the slots below, definition: "Make each change to where a person works and which items they hold, so that where a person works and which items they hold is altered on purpose, and what depended on the old way still works. What is altered is stated by the fixed asset record. Why it is made is stated by the people record. Whom and what it touches is stated by the fixed asset record and the access grant record. What could go wrong is stated by nothing, because no record says what could go wrong when a person moves. How it is undone is stated by nothing, because the register says where an item is now, and not where it was before. It is approved only by the decision rights record. That it took hold is shown by the fixed asset record. It starts when someone moves, a person leaves or the monthly review falls due. It reads the people and fixed asset records. It is held to the decision rights record and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the fixed asset record."
export const e10_1_4_1: Element = {
  id: "10.1.4.1", level: 4, parent: E10_1_4,
  pcf_id: 10965,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: People, words: "where a person works and which items they hold" }, {
    from_to: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    reason: proposed({ record: People }, TEMPLATE_DRAFT),
    touches: proposed([{ record: FixedAsset }, { record: AccessGrant }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a person moves" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the register says where an item is now, and not where it was before" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([
    { kind: "event", ref: PersonMoved },
    { kind: "event", ref: PersonLeft },
    { kind: "schedule", ref: MonthlyReviewDue },
  ], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
