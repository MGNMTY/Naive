import { E13, E13_5, E13_5_2_1, E13_5_3_3, E13_5_3_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmApproachesDecision, KmAssessmentComputation, KmStrategyDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const KmStrategyDecided = owed("km-strategy-decided", "trigger", "an event with no module yet", "the KM strategy is decided");
const KmApproachGapFound = owed("km-approach-gap-found", "trigger", "an event with no module yet", "the KM assessment names a gap an approach must close");

// APQC PCF 8.0, element 20965, name: "Design and implement KM capabilities"
// APQC PCF 8.0, element 20965, definition: "Creating knowledge bases and other repositories to preserve and develop company expertise, and to train new employees."
// Ours, printed from the slots below, name: "Build the capability for keeping knowledge in new ways"
// Ours, printed from the slots below, definition: "Build the capability for keeping knowledge in new ways, so that the business can do what keeping knowledge in new ways asks of it when it is needed. What it lets the business do is stated by the KM approaches decision. How well it can do it today is stated by km assessment, which activity 13.5.2.1 computes. How well it needs to is stated by the KM strategy decision. It rests on the request record that activity 13.5.3.4 writes, the request record that activity 13.5.3.3 writes and the connection record. What the shortfall costs is stated by nothing, because nobody has put a price on staying with the old ways. Who answers for it is stated by the KM strategy decision. It starts when the KM strategy is decided or the KM assessment names a gap an approach must close. It reads the performance assessment, knowledge article and connection records. It is held to the KM strategy record. The capabilities agent performs it. It writes the request, metric, employee communication, organizational change, process improvement, process, project and decision record records. It records the KM approaches decision."
export const e13_5_3: Element = {
  id: "13.5.3", level: 3, parent: E13_5,
  pcf_id: 20965,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: KnowledgeArticle, words: "keeping knowledge in new ways" }, {
    does: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    level: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    needed: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Request, writer: E13_5_3_4 }, { record: Request, writer: E13_5_3_3 }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on staying with the old ways" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmApproachesDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PerformanceAssessment, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: KmStrategyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: KmStrategyDecided },
    { kind: "event", ref: KmApproachGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to preserve and develop company expertise , and to train new employees", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
