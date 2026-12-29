import { E8_4_3, E8_4_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataLifecycleConformance, DataLifecycleConformanceComputation, ItAgent } from "../../../../shared/owed.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20778, name: "Implement and execute data administration responsibilities"
// APQC PCF 8.0, element 20778, definition: "Implementing and executing strategies for processes and technologies that support the collection, managing, and storing of data."
// Ours, printed from the slots below, name: "Run the process for storing records and erasing them on time"
// Ours, printed from the slots below, definition: "Run the process for storing records and erasing them on time, so that storing records and erasing them on time comes out the same way each time, whoever does the work. What starts it is stated by the policy record. What it takes in is stated by the knowledge sources record and the venture data model record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the obligation record. What comes out is stated by data lifecycle conformance, which activity 8.4.3.2 computes. Whether it goes right is seen from data lifecycle conformance, which activity 8.4.3.2 computes. Who answers for it is stated by the knowledge sources record. It starts when the policy record is written. It reads the policy, knowledge sources and venture data model records. The IT agent performs it. It computes data lifecycle conformance."
export const e8_4_3_2: Element = {
  id: "8.4.3.2", level: 4, parent: E8_4_3,
  pcf_id: 20778,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeSources, words: "storing records and erasing them on time" }, {
    start: proposed({ record: Policy }, TEMPLATE_DRAFT),
    uses: proposed([{ record: KnowledgeSources }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataLifecycleConformance, type: "computed", place: "inside", by: DataLifecycleConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
