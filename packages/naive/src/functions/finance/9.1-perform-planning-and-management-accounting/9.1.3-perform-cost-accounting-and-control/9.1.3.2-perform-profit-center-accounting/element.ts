import { E9_1_3, E9_1_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, Profitability, ProfitabilityComputation } from "../../../../shared/owed.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";

// APQC PCF 8.0, element 14057, name: "Perform profit center accounting"
// APQC PCF 8.0, element 14057, definition: "Determining the revenue, profits, and losses incurred by each unit within the organization that produces profit."
// Ours, printed from the slots below, name: "Work out each metric of each unit's profit"
// Ours, printed from the slots below, definition: "Work out each metric of each unit's profit, so that how each unit's profit is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is profitability, which activity 9.1.3.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the journal entry record is written. It reads the journal entry, org unit, ledger account and metric reading records. The finance agent performs it. It computes profitability."
export const e9_1_3_2: Element = {
  id: "9.1.3.2", level: 4, parent: E9_1_3,
  pcf_id: 14057,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: OrgUnit, words: "each unit's profit" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ProfitabilityComputation, from: E9_1_3_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
