import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FloorWorker } from "../../../../shared/owed.ts";
import { E4_3_2 } from "../../../handles.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 10313, name: "Rerun defective items"
// APQC PCF 8.0, element 10313, definition: "Reproducing the items produced defectively. Assess the produced items by conducting quality and standardization tests in order to diagnose any discrepancies. Reproduce defective items."
// Ours, printed from the slots below, name: "Put right each issue with a unit that came out defective and must be made again"
// Ours, printed from the slots below, definition: "Put right each issue with a unit that came out defective and must be made again, so that what has gone wrong with a unit that came out defective and must be made again is put right, and does not come back. What went wrong is stated by the inspection record. Whom it harms, and how badly, is stated by the production order record. Why it happened is stated by the corrective action record. What puts it right is stated by the production order record. Who answers for it is stated by the production order record. That it is over is shown by the inspection record. It starts when the lot record is written. It reads the production order, lot and quality standard records. It is held to the function switch record. The floor worker performs it. It writes the production order record."
export const e4_3_2_4: Element = {
  id: "4.3.2.4", level: 4, parent: E4_3_2,
  pcf_id: 10313,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("put right", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Lot, words: "a unit that came out defective and must be made again" }, {
    what: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    harmed: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    fix: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductionOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("diagnose any discrepancies", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
