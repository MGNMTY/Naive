import { E8_7_6 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ItCalendarEntry } from "../../../../../records/types/it-calendar-entry.record.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

const ExportRequested = owed("export-requested", "trigger", "a request with no module yet", "someone asks for an export");

// APQC PCF 8.0, element 20911, name: "Produce and distribute output media"
// APQC PCF 8.0, element 20911, definition: "Identify and introduce resources to display output in a viewable form to key decision makers and evaluators."
// Ours, printed from the slots below, name: "Answer each request for a copy of what an IT system holds"
// Ours, printed from the slots below, definition: "Answer each request for a copy of what an IT system holds, so that whoever asks for a copy of what an IT system holds gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the permission record. Who may answer it is stated by the service record. By when it is answered is stated by the service request record. The answer, and why, is stated by the service request record. It starts when someone asks for an export. It reads the metric, metric reading and service request records. The IT agent performs it. It writes the it calendar entry and artifact records."
export const e8_7_6_6: Element = {
  id: "8.7.6.6", level: 4, parent: E8_7_6,
  pcf_id: 20911,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "a copy of what an IT system holds" }, {
    asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Permission }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItCalendarEntry, type: "stored", place: "inside" },
    { record: Artifact, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: ExportRequested }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to display output in a viewable form to key decision makers and evaluators", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
