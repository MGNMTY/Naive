// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_2_5, E6_4 } from "./handles.ts";
import { E13_4_1, E13_8_10, E13_8_11, E13_9_3 } from "../../capabilities/pcf/handles.ts";
import { E8_3_1, E8_3_2, E8_3_4 } from "../../it/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_3, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { RiskTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConsumerProductSafetyStandardControl = owed("consumer-product-safety-standard", "control", "a rule the function views name, with no module yet", "risk assessment under the international consumer product safety standard");
const RecordRiskRequest = owed("record-risk", "request", "a request kind with no module yet", "record risk");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HazardEvidenceArrived = owed("hazard-evidence-arrived", "trigger", "an event with no module yet", "new evidence on a recall's hazard arrives");
const RecallOpened = owed("recall-opened", "trigger", "an event with no module yet", "a recall is opened");

// APQC PCF 8.0, element 20112, name: "Assess the likelihood and consequences of occurrence of any hazards"
// APQC PCF 8.0, element 20112, definition: "Performing risk analysis. Identify all dangers, evaluate how probable they are, and what kinds of negative results or adverse side effect they carry."
// Ours, printed from the slots below, name: "Assess each risk to people who hold a recalled product"
// Ours, printed from the slots below, definition: "Assess each risk to people who hold a recalled product, so that what could harm people who hold a recalled product is answered before it happens. What could happen is stated by the recall record. What would cause it is stated by the bug record and the support case record. Its likelihood is stated by the risk record. What it would do is stated by the recall record. What is done about it is stated by the recall record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when a recall is opened or new evidence on a recall's hazard arrives. It reads the recall, product, bug, risk and support case records. It is held to the risk assessment under the international consumer product safety standard record. The customer service agent performs it. It writes the recall record. It raises a request to record risk."
export const e6_4_2: Element = {
  id: "6.4.2", level: 3, parent: E6_4,
  pcf_id: 20112,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Recall, words: "people who hold a recalled product" }, {
    event: proposed({ record: Recall }, TEMPLATE_DRAFT),
    source: proposed([{ record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Recall }, TEMPLATE_DRAFT),
    answer: proposed({ record: Recall }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Recall, type: "stored", place: "inside" },
    { record: RecordRiskRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Risk, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsumerProductSafetyStandardControl, source: E6 }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RecallOpened },
    { kind: "event", ref: HazardEvidenceArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_3_2,"kind":"input"},{"to":E8_3_4,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E6_2_5,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_9_3,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
