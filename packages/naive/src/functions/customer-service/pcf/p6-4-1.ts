// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_4, E6_4_1 } from "./handles.ts";
import { TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RecallStrategyDecision = owed("recall-strategy", "decision", "a decision kind with no module yet", "recall strategy");
const StartRecallDecision = owed("start-recall", "decision", "a decision kind with no module yet", "start recall");
const StopDistributionRequest = owed("stop-distribution", "request", "a request kind with no module yet", "stop distribution");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BugsShowedHazard = owed("bugs-showed-hazard", "trigger", "an event with no module yet", "bugs show a hazard in units customers hold");
const CasesShowedHazard = owed("cases-showed-hazard", "trigger", "an event with no module yet", "support cases show a hazard in units customers hold");
const RegulatorShowedHazard = owed("regulator-showed-hazard", "trigger", "an event with no module yet", "a regulator shows a hazard in units customers hold");

// APQC PCF 8.0, element 20111, name: "Initiate recall"
// APQC PCF 8.0, element 20111, definition: "Commencing the removal process of defective products."
// Ours, printed from the slots below, name: "Make the decision about starting a recall"
// Ours, printed from the slots below, definition: "Make the decision about starting a recall, so that the choice about starting a recall is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record and the bug record. What could be chosen is stated by the recall strategy decision. The options are judged by the obligation record and the risk record. What is known about each option is stated by the support case record, the bug record, the risk record and the sales order record. Who may decide is stated by the decision rights record. What follows from it is stated by the recall record and a request to stop distribution that process 6.4.1 raises. It starts when support cases show a hazard in units customers hold, bugs show a hazard in units customers hold or a regulator shows a hazard in units customers hold. It reads the support case, product, bug, risk, obligation and sales order records. It is held to the decision rights record. The customer service agent performs it. It writes the recall record. It records the start recall decision. It raises a request to stop distribution."
export const e6_4_1: Element = {
  id: "6.4.1", level: 3, parent: E6_4,
  pcf_id: 20111,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: StartRecallDecision, words: "starting a recall" }, {
    question: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    options: proposed({ decision: RecallStrategyDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Risk }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Bug }, { record: Risk }, { record: SalesOrder }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Recall }, { request: StopDistributionRequest, raised_by: E6_4_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StartRecallDecision, type: "stored", place: "inside" },
    { record: Recall, type: "stored", place: "inside" },
    { record: StopDistributionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CasesShowedHazard },
    { kind: "event", ref: BugsShowedHazard },
    { kind: "event", ref: RegulatorShowedHazard },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
