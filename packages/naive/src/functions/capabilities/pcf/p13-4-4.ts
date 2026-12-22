// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_4, E13_4_4 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SustainedPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { ChangePlan, SustainedPerformance } from "../../metamodel/owed-records.ts";
import { LessonLearnedRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { ChangeAdoptionReached, ChangedProcessFellBack, ChangeReviewDue } from "../../metamodel/owed-triggers.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";

// APQC PCF 8.0, element 11137, name: "Sustain improvement"
// APQC PCF 8.0, element 11137, definition: "Sustaining the impact of the change process in order to enact continual process improvement. Monitor the performance of re-engineered business processes. Identify best practices and potential issues. Effectuate remedial steps."
export const e13_4_4: Element = {
  id: "13.4.4", level: 3, parent: E13_4,
  pcf_id: 11137,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("sustain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: SustainedPerformance, type: "computed", place: "inside", by: SustainedPerformanceComputation },
    { record: LessonLearnedRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ChangeAdoptionReached },
    { kind: "schedule", ref: ChangeReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("enact continual process improvement", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11164, name: "Monitor improved process performance"
// APQC PCF 8.0, element 11164, definition: "Monitoring the performance of improved business processes. Track the key performance indicators of the upgraded processes in order to gauge its contribution to the desired change. Expedite through the use of business process management software."
export const e13_4_4_1: Element = {
  id: "13.4.4.1", level: 4, parent: E13_4_4,
  pcf_id: 11164,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainedPerformance, type: "computed", place: "inside", by: SustainedPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("gauge its contribution to the desired change", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11165, name: "Capture and reuse lessons learned from change process"
// APQC PCF 8.0, element 11165, definition: "Documenting and standardizing insights gleaned and the knowledge acquired from studying the change process already implemented. Create case studies/best practices guides from the process of implementing change. Include experienced personnel."
export const e13_4_4_2: Element = {
  id: "13.4.4.2", level: 4, parent: E13_4_4,
  pcf_id: 11165,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: LessonLearnedRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: SustainedPerformance, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11166, name: "Take corrective action as necessary"
// APQC PCF 8.0, element 11166, definition: "Implement corrective action to adjust the re-engineered processes for maximizing the desired impact. Adjust business processes and systems to implement the desired change."
export const e13_4_4_3: Element = {
  id: "13.4.4.3", level: 4, parent: E13_4_4,
  pcf_id: 11166,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("take", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: SustainedPerformance, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: ChangedProcessFellBack }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: proposed("to adjust the re - engineered processes for maximizing the desired impact", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};
