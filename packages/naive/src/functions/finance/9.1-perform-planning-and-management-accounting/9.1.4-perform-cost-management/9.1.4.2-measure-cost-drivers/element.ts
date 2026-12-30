import { E9_1_4, E9_1_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostDriverMeasures, CostDriverMeasuresComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 10779, name: "Measure cost drivers"
// APQC PCF 8.0, element 10779, definition: "Calculating cost drivers."
// Ours, printed from the slots below, name: "Measure each metric of each cause of cost"
// Ours, printed from the slots below, definition: "Measure each metric of each cause of cost, so that how each cause of cost is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the ledger account record and the metric record. It is worked out by the metric record. The latest reading is cost driver measures, which activity 9.1.4.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the ledger account record is written. It reads the ledger account, journal entry and metric reading records. It is held to the decision rights record. The finance agent performs it. It computes cost driver measures."
export const e9_1_4_2: Element = {
  id: "9.1.4.2", level: 4, parent: E9_1_4,
  pcf_id: 10779,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: LedgerAccount, words: "each cause of cost" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: LedgerAccount }, { record: Metric }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CostDriverMeasures, type: "computed", place: "inside", by: CostDriverMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LedgerAccount, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
