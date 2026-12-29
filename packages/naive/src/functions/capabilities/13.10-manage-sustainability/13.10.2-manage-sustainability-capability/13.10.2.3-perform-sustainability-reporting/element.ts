import { E13_10_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, SustainabilityStatementDocument } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21601, name: "Perform sustainability reporting"
// APQC PCF 8.0, element 21601, definition: "Conducting and supporting sustainability reporting. Collect, analyze, and report sustainability performance to requirements. Align reporting across functional units and support teams."
// Ours, printed from the slots below, name: "Put together the report on sustainability"
// Ours, printed from the slots below, definition: "Put together the report on sustainability, so that its readers know how sustainability stands, and can trust the figures without asking again. Who reads it is stated by the relationship record. What they decide with it is stated by the goal record. The period it covers is stated by the metric reading record. What it says is stated by the sustainability statement record. Its figures come from the metric reading record and the money summary record. When it is due is stated by the obligation record and the metric record. Who stands behind it is stated by the publication policy record. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading and money summary records. It is held to the publication policy record. The capabilities agent performs it. It writes the metric reading record. It compiles sustainability statement."
export const e13_10_2_3: Element = {
  id: "13.10.2.3", level: 4, parent: E13_10_2,
  pcf_id: 21601,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("put together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Metric, words: "sustainability" }, {
    readers: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    decides: proposed({ record: Goal }, TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { record: MoneySummary }], TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: Metric }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: SustainabilityStatementDocument, type: "compiled", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ],
  output_types: ["compiled", "stored"],
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
