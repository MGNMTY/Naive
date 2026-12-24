import { E13_10_2_3 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, SustainabilityStatementDocument } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { PublicationPolicy } from "../../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21603, name: "Prepare sustainability statements"
// APQC PCF 8.0, element 21603, definition: "Preparing sustainability statements. Given the multitude of potential audiences for reporting, alignment and consistency of sustainability statements provides clarity and reusability for those audiences."
// Ours, printed from the slots below, name: "Prepare the communication about the business's sustainability record"
// Ours, printed from the slots below, definition: "Prepare the communication about the business's sustainability record, so that the people the business's sustainability record matters to know what they need to know, in time to use it. Whom it is for is stated by the relationship record and the publication policy record. What it says is stated by the sustainability statement record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures what readers do after reading the statement. It goes out only once approved by the publication policy record and the decision rights record. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading and money summary records. It is held to the publication policy record. The capabilities agent performs it. It compiles sustainability statement."
export const e13_10_2_3_2: Element = {
  id: "13.10.2.3.2", level: 5, parent: E13_10_2_3,
  pcf_id: 21603,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CommunicationTemplate, { of: Metric, words: "the business's sustainability record" }, {
    audience: proposed([{ record: Relationship }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    message: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures what readers do after reading the statement" }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
