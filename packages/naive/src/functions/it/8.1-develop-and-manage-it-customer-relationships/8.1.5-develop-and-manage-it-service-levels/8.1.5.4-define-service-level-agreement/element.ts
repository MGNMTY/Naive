import { E8_1_5, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BreachActionDecision, ItAgent, ItDemandForecast, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20636, name: "Define service level agreement"
// APQC PCF 8.0, element 20636, definition: "Designing and maintaining commitment of service by performance evaluation of IT services and communicate the results to the management."
// Ours, printed from the slots below, name: "Draft the agreement on the hours, targets and response of one IT service"
// Ours, printed from the slots below, definition: "Draft the agreement on the hours, targets and response of one IT service, so that each side knows what it promised about the hours, targets and response of one IT service, and can hold the other to it. Who is bound is stated by the service record. What each side must do is stated by the service level record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the service level record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the breach action decision. It starts when the service record is written, the it demand forecast record is written or the requirement record is written. It reads the service, obligation, it demand forecast, requirement and metric reading records. It is held to the decision rights record. The IT agent performs it. It writes the service level and request records."
export const e8_1_5_4: Element = {
  id: "8.1.5.4", level: 4, parent: E8_1_5,
  pcf_id: 20636,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: ServiceLevel, words: "the hours, targets and response of one IT service" }, {
    parties: proposed({ record: Service }, TEMPLATE_DRAFT),
    promises: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ItDemandForecast, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
