import { E8_1_7, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BreachActionDecision, Founder, ItServicePerformance, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";

// APQC PCF 8.0, element 20650, name: "Triage SLA compliance issues"
// APQC PCF 8.0, element 20650, definition: "Prioritizing SLA compliance issues and plan for remediation."
// Ours, printed from the slots below, name: "Answer each issue with an IT service that missed its promised level"
// Ours, printed from the slots below, definition: "Answer each issue with an IT service that missed its promised level, so that what has gone wrong with an IT service that missed its promised level is put right, and does not come back. What went wrong is stated by it service performance, which activity 8.1.7.1 computes. Whom it harms, and how badly, is stated by the incident record. Why it happened is stated by the incident record and the bug record. What puts it right is stated by the breach action decision. Who answers for it is stated by the service record. That it is over is shown by it service performance, which activity 8.1.7.1 computes. It starts when the it service performance record is written. It reads the it service performance, service level, incident, bug, service and service request records. The founder performs it. It writes the decision record, request and ranking records. It records the breach action decision."
export const e8_1_7_2: Element = {
  id: "8.1.7.2", level: 4, parent: E8_1_7,
  pcf_id: 20650,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ServiceLevel, words: "an IT service that missed its promised level" }, {
    what: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Incident }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Incident }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BreachActionDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServicePerformance, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
