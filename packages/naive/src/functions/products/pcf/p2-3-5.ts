// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_3 } from "./handles.ts";
import { E6_2_4, E6_4_1, E6_4_3, E6_4_6 } from "../../customer-service/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RecallStrategyDecision } from "../../metamodel/owed-decisions.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { RecallProcedureRequest, RegisterHazardsRequest } from "../../metamodel/owed-requests.ts";
import { ProductsAgent } from "../../metamodel/owed-roles.ts";
import { CapabilityAboutToLaunch, P0BugNamedHazard, RiskNamedHazard } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20092, name: "Develop recall strategy"
// APQC PCF 8.0, element 20092, definition: "Establishing procedures to handle recalls of defective products."
export const e2_3_5: Element = {
  id: "2.3.5", level: 3, parent: E2_3,
  pcf_id: 20092,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: RecallStrategyDecision, type: "stored", place: "inside" },
    { record: RecallProcedureRequest, type: "stored", place: "inside" },
    { record: RegisterHazardsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Process, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: Obligation, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityAboutToLaunch },
    { kind: "event", ref: P0BugNamedHazard },
    { kind: "event", ref: RiskNamedHazard },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to handle recalls of defective products", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E6_4_1,"kind":"control"},{"to":E6_4_3,"kind":"control"},{"to":E6_2_4,"kind":"control"},{"to":E6_4_6,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
