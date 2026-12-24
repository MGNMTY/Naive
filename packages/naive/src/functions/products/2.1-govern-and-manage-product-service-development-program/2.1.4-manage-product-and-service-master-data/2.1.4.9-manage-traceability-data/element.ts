import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4, E2_1_4_9 } from "../../../handles.ts";
import { AccessAndRetentionDecision, DataAccessDecision, DisclosureLevelsControl, ProductsAgent, Traceability, TraceabilityComputation } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Recall } from "../../../../../records/types/recall.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 11749, name: "Manage traceability data"
// APQC PCF 8.0, element 11749, definition: "Identifying and handling data accessed by the permitted touch points. Ensure that no data is accessible to any unnecessary recipient. Data flow should be controlled through secured access and free from unauthorized access."
// Ours, printed from the slots below, name: "Keep the information about where each part of a product came from, and where it went"
// Ours, printed from the slots below, definition: "Keep the information about where each part of a product came from, and where it went, so that anyone who may see it can rely on what is on record about where each part of a product came from, and where it went. What it says is stated by traceability, which activity 2.1.4.9 computes. Where it comes from is stated by the bill of materials record, the software release record and the configuration item record. What it is used for is stated by the recall record. That it is right is shown by the bill of materials record and the configuration item record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when the bill of materials record is written. It reads the bill of materials, software release and configuration item records. It is held to the disclosure levels record. The products agent performs it. It computes traceability."
export const e2_1_4_9: Element = {
  id: "2.1.4.9", level: 4, parent: E2_1_4,
  pcf_id: 11749,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BillOfMaterials, words: "where each part of a product came from, and where it went" }, {
    holds: proposed({ computed: TraceabilityComputation, from: E2_1_4_9 }, TEMPLATE_DRAFT),
    source: proposed([{ record: BillOfMaterials }, { record: SoftwareRelease }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Recall }, TEMPLATE_DRAFT),
    correct: proposed([{ record: BillOfMaterials }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Traceability, type: "computed", place: "inside", by: TraceabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DisclosureLevelsControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
