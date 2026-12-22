// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_4 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E8_7_8 } from "../../it/pcf/handles.ts";
import { E5_3_3, E5_3_4 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RecoveryLimitsDecision } from "../../metamodel/owed-decisions.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { CustomersFirstDepended, DependencyChanged, ProductChanged, ServiceLevelChanged } from "../../metamodel/owed-triggers.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 11221, name: "Develop the business resilience strategy"
// APQC PCF 8.0, element 11221, definition: "Creating a strategy for rapidly adapting to disturbances. Maintain continuous business processes and protecting employees, assets, and overall brand equity. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
export const e11_4_1: Element = {
  id: "11.4.1", level: 3, parent: E11_4,
  pcf_id: 11221,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E10_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
