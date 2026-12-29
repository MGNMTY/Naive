import { E8_7, E8_7_6_1, E8_7_6_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, OperationsHealth, OperationsHealthComputation, OperationsPlanDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { JobRun } from "../../../../records/types/job-run.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ItCalendarEntry } from "../../../../records/types/it-calendar-entry.record.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { SecurityAlert } from "../../../../records/types/security-alert.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";

const ProbeFailed = owed("probe-failed", "trigger", "an event with no module yet", "a probe fails");
const CheckFailed = owed("check-failed", "trigger", "an event with no module yet", "a check fails");
const JobMissed = owed("job-missed", "trigger", "an event with no module yet", "a job misses");

// APQC PCF 8.0, element 20905, name: "Develop and manage service delivery operations"
// APQC PCF 8.0, element 20905, definition: "Developing and managing different delivery services using service delivery systems for operational activities within the IT function in order to achieve organizations goal."
// Ours, printed from the slots below, name: "Develop and run the process for keeping IT services running day to day"
// Ours, printed from the slots below, definition: "Develop and run the process for keeping IT services running day to day, so that keeping IT services running day to day comes out the same way each time, whoever does the work. What starts it is stated by the service record and the operations plan decision. What it takes in is stated by the configuration item record, the connection record and the fixed asset record. The steps are stated by the operations plan decision. The rules it is held to are stated by the service level record and the continuity plan record. What comes out is stated by the incident record and operations health, which activity 8.7.6.1 computes. Whether it goes right is seen from operations health, which activity 8.7.6.4 computes. Who answers for it is stated by the service record. It starts when a probe fails, a check fails or a job misses. It reads the connection, configuration item, service, continuity plan, fixed asset, postmortem, people, service request and policy records. The IT agent performs it. It writes the incident, service, metric, metric reading, job run, decision record, it calendar entry, artifact, security alert, request and ranking records. It computes operations health."
export const e8_7_6: Element = {
  id: "8.7.6", level: 3, parent: E8_7,
  pcf_id: 20905,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Service, words: "keeping IT services running day to day" }, {
    start: proposed([{ record: Service }, { decision: OperationsPlanDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ServiceLevel }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    result: proposed([{ record: Incident }, { computed: OperationsHealthComputation, from: E8_7_6_1 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Incident, type: "stored", place: "inside" },
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
    { record: Service, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: JobRun, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ItCalendarEntry, type: "stored", place: "inside" },
    { record: Artifact, type: "stored", place: "inside" },
    { record: SecurityAlert, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: People, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProbeFailed },
    { kind: "event", ref: CheckFailed },
    { kind: "event", ref: JobMissed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
