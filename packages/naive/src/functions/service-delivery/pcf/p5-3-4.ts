// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_3, E5_3_4 } from "./handles.ts";
import { E13_1_5, E13_3_2, E13_3_3, E13_8_6, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ServicePerformanceComputation = owed("service-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const ServicePerformance = owed("service-performance", "record-type", "a derived record type with no module yet");
const ServiceRun = owed("service-run", "record-type", "the function views name it; its schema is not built");
const ServiceSystem = owed("service-system", "record-type", "the function views name it; its schema is not built");
const RemedyRequest = owed("remedy", "request", "a request kind with no module yet", "remedy");
const TellTheCustomerRequest = owed("tell-the-customer", "request", "a request kind with no module yet", "tell the customer");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceLevelReviewWindowClosed = owed("service-level-review-window-closed", "trigger", "a schedule with no module yet", "a review window of a service level closes");
const ServiceRunMissed = owed("service-run-missed", "trigger", "an event with no module yet", "a service run is missed");
const SupportCaseNamedDeliveredService = owed("support-case-named-delivered-service", "trigger", "an event with no module yet", "a support case names a delivered service");

// APQC PCF 8.0, element 21638, name: "Assure service delivery system service"
// APQC PCF 8.0, element 21638, definition: "Monitoring and assuring service delivery system performance to maintain service quality, reliability, and compliance with defined service standards and expectations."
// Ours, printed from the slots below, name: "Assure the performance of each service a customer is receiving"
// Ours, printed from the slots below, definition: "Assure the performance of each service a customer is receiving, so that where each service a customer is receiving falls short is seen while there is still time to act. What was expected is stated by the service level record and the obligation record. What happened is stated by the service run record, the service engagement record and the support case record. How far apart the two are is service performance, which process 5.3.4 computes. Why they differ is stated by the service run record. What is done about it is stated by a remedy request that process 5.3.4 raises and a request to tell the customer that process 5.3.4 raises. It starts when a review window of a service level closes, a service run is missed or a support case names a delivered service. It reads the service run, service engagement, service level, support case and obligation records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service run record. It raises a remedy request and a request to tell the customer. It computes service performance."
export const e5_3_4: Element = {
  id: "5.3.4", level: 3, parent: E5_3,
  pcf_id: 21638,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.6), content: proposed("assure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceSystem, words: "each service a customer is receiving" }, {
    expected: proposed([{ record: ServiceLevel }, { record: Obligation }], TEMPLATE_DRAFT),
    happened: proposed([{ record: ServiceRun }, { record: ServiceEngagement }, { record: SupportCase }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ServiceRun }, TEMPLATE_DRAFT),
    answer: proposed([{ request: RemedyRequest, raised_by: E5_3_4 }, { request: TellTheCustomerRequest, raised_by: E5_3_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to maintain service quality , reliability , and compliance with defined service standards and expectations", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
