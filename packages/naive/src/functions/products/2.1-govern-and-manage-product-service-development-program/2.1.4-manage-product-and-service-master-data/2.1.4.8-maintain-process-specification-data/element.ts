import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4, E2_1_4_8 } from "../../../handles.ts";
import { AccessAndRetentionDecision, DataAccessDecision, ProcessRequest, ProductsAgent } from "../../../../shared/owed.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { ServiceRun } from "../../../../../records/types/service-run.record.ts";

// APQC PCF 8.0, element 11748, name: "Maintain process specification data"
// APQC PCF 8.0, element 11748, definition: "Directing and handling data with respect to the procedures followed across different functions and mission critical applications."
// Ours, printed from the slots below, name: "Keep the information about how each way of working must be run"
// Ours, printed from the slots below, definition: "Keep the information about how each way of working must be run, so that anyone who may see it can rely on what is on record about how each way of working must be run. What it says is stated by the process record. Where it comes from is stated by the product record and a process request that activity 2.1.4.8 raises. What it is used for is stated by the production order record and the service run record. That it is right is shown by the process record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when the product record is written. It reads the product and process records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It raises a process request."
export const e2_1_4_8: Element = {
  id: "2.1.4.8", level: 4, parent: E2_1_4,
  pcf_id: 11748,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Process, words: "how each way of working must be run" }, {
    holds: proposed({ record: Process }, TEMPLATE_DRAFT),
    source: proposed([{ record: Product }, { request: ProcessRequest, raised_by: E2_1_4_8 }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: ProductionOrder }, { record: ServiceRun }], TEMPLATE_DRAFT),
    correct: proposed({ record: Process }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
