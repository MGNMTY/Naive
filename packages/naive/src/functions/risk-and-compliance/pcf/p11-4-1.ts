// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_4 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E8_7_8 } from "../../it/pcf/handles.ts";
import { E5_3_3, E5_3_4 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RecoveryLimitsDecision = owed("recovery-limits", "decision", "a decision kind with no module yet", "recovery limits");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomersFirstDepended = owed("customers-first-depended", "trigger", "an event with no module yet", "customers first depend on the business");
const DependencyChanged = owed("dependency-changed", "trigger", "an event with no module yet", "a dependency changes");
const ProductChanged = owed("product-changed", "trigger", "an event with no module yet", "a product changes");
const ServiceLevelChanged = owed("service-level-changed", "trigger", "an event with no module yet", "a service level changes");

// APQC PCF 8.0, element 11221, name: "Develop the business resilience strategy"
// APQC PCF 8.0, element 11221, definition: "Creating a strategy for rapidly adapting to disturbances. Maintain continuous business processes and protecting employees, assets, and overall brand equity. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Make the decision about how long each piece of vital work may stop"
// Ours, printed from the slots below, definition: "Make the decision about how long each piece of vital work may stop, so that the choice about how long each piece of vital work may stop is made once, by the one who may make it, for reasons that can be read later. The question is stated by the continuity plan record. What could be chosen is stated by the recovery limits decision. The options are judged by the service level record and the support policy record. What is known about each option is stated by the product record, the risk record and the relationship record. Who may decide is stated by the decision rights record. What follows from it is stated by the continuity plan record. It starts when customers first depend on the business, a product changes, a service level changes or a dependency changes. It reads the product, service level, support policy, risk and relationship records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the continuity plan record. It records the recovery limits decision."
export const e11_4_1: Element = {
  id: "11.4.1", level: 3, parent: E11_4,
  pcf_id: 11221,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RecoveryLimitsDecision, words: "how long each piece of vital work may stop" }, {
    question: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    options: proposed({ decision: RecoveryLimitsDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: ServiceLevel }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: Risk }, { record: Relationship }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContinuityPlan, type: "stored", place: "inside" },
    { record: RecoveryLimitsDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomersFirstDepended },
    { kind: "event", ref: ProductChanged },
    { kind: "event", ref: ServiceLevelChanged },
    { kind: "event", ref: DependencyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E10_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
