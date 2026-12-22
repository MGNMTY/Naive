// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_4, E6_4_4 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EndRecallDecision } from "../../metamodel/owed-decisions.ts";
import { RecallNoticeDocument } from "../../metamodel/owed-documents.ts";
import { RecallEffectiveness } from "../../metamodel/owed-records.ts";
import { FileReportRequest, PressReleaseRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { RecallEffectivenessReachedLine, RegulatorClosedRecall } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";

// APQC PCF 8.0, element 20116, name: "Manage recall termination"
// APQC PCF 8.0, element 20116, definition: "Ending product recalls, communicating to the public and filing reports."
export const e6_4_6: Element = {
  id: "6.4.6", level: 3, parent: E6_4,
  pcf_id: 20116,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("terminate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: EndRecallDecision, type: "stored", place: "inside" },
    { record: Recall, type: "stored", place: "inside" },
    { record: RecallNoticeDocument, type: "compiled", place: "inside" },
    { record: FileReportRequest, type: "stored", place: "inside" },
    { record: PressReleaseRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: RecallEffectiveness, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RecallEffectivenessReachedLine },
    { kind: "event", ref: RegulatorClosedRecall },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E6_4_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
