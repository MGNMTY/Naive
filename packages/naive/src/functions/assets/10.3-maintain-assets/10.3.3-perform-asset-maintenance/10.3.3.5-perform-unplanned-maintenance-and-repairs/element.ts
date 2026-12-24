import { E10_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, LicensedWorkOnlyByALicensedSupplierControl, RepairSpendDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19257, name: "Perform unplanned maintenance and repairs"
// APQC PCF 8.0, element 19257, definition: "Performing repairs that occur outside of normal routine or preventative maintenance."
// Ours, printed from the slots below, name: "Repair each issue with an asset that cannot wait for planned work"
// Ours, printed from the slots below, definition: "Repair each issue with an asset that cannot wait for planned work, so that what has gone wrong with an asset that cannot wait for planned work is put right, and does not come back. What went wrong is stated by the work order record. Whom it harms, and how badly, is stated by the work order record. Why it happened is stated by the work order record. What puts it right is stated by the work order record and the repair spend decision. Who answers for it is stated by the work order record. That it is over is shown by the work order record. It starts when a work order is scheduled or a fault is reported. It reads the work order and fixed asset records. It is held to the decision rights record and the rule that only a licensed supplier does licensed work. The assets agent performs it. It writes the work order record. It records the repair spend decision."
export const e10_3_3_5: Element = {
  id: "10.3.3.5", level: 4, parent: E10_3_3,
  pcf_id: 19257,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("repair", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: WorkOrder, words: "an asset that cannot wait for planned work" }, {
    what: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    harmed: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    fix: proposed([{ record: WorkOrder }, { decision: RepairSpendDecision }], TEMPLATE_DRAFT),
    owner: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: RepairSpendDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_3_3 },
    { ref: LicensedWorkOnlyByALicensedSupplierControl, source: E10_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
