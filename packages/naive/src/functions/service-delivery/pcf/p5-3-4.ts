// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_3 } from "./handles.ts";
import { E13_1_5, E13_3_2, E13_3_3, E13_8_6, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ServicePerformanceComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { ServicePerformance, ServiceRun } from "../../metamodel/owed-records.ts";
import { RemedyRequest, TellTheCustomerRequest } from "../../metamodel/owed-requests.ts";
import { ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { ServiceLevelReviewWindowClosed, ServiceRunMissed, SupportCaseNamedDeliveredService } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21638, name: "Assure service delivery system service"
// APQC PCF 8.0, element 21638, definition: "Monitoring and assuring service delivery system performance to maintain service quality, reliability, and compliance with defined service standards and expectations."
export const e5_3_4: Element = {
  id: "5.3.4", level: 3, parent: E5_3,
  pcf_id: 21638,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.6), content: proposed("assure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ServicePerformance, type: "computed", place: "inside", by: ServicePerformanceComputation },
    { record: ServiceRun, type: "stored", place: "inside" },
    { record: RemedyRequest, type: "stored", place: "inside" },
    { record: TellTheCustomerRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceRun, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ServiceLevelReviewWindowClosed },
    { kind: "event", ref: ServiceRunMissed },
    { kind: "event", ref: SupportCaseNamedDeliveredService },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to maintain service quality , reliability , and compliance with defined service standards and expectations", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
