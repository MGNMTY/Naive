// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_1, E6_2_2, E6_2_3, E6_3_2 } from "./handles.ts";
import { E8_1_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { CustomerExperienceStrategy, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { CustomerExperienceStrategyChanged, IntakeFinished } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20086, name: "Define customer service requirements across the enterprise"
// APQC PCF 8.0, element 20086, definition: "Identifying the customer service requirements across the organization, including the needs and expectations of different customer segments. Additionally this includes defining a set of behaviors, skills, and policies needed to provide customer service effectively across the enterprise."
export const e6_1_1: Element = {
  id: "6.1.1", level: 3, parent: E6_1,
  pcf_id: 20086,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: VenturePhaseControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: CustomerExperienceStrategyChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide customer service effectively across the enterprise", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
