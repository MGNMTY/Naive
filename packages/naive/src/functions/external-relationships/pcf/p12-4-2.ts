// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E13_2_2 } from "../../capabilities/pcf/handles.ts";
import { E9_6_2, E9_7_2, E9_7_4 } from "../../finance/pcf/handles.ts";
import { E8_3_3, E8_3_5, E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_2_2, E3_5_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_2_1, E4_2_3 } from "../../supply-chain/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { GovernanceSummaryDocument } from "../../metamodel/owed-documents.ts";
import { ChangeGovernanceRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { GovernanceDisclosureDue, GovernanceRecordChanged } from "../../metamodel/owed-triggers.ts";
import { Board } from "../../../records/types/board.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";

// APQC PCF 8.0, element 11045, name: "Manage corporate governance policies"
// APQC PCF 8.0, element 11045, definition: "Administering the system of rules, practices, and processes through which a company is directed and controlled. Balance stakeholder interests including shareholders, management, customers, suppliers, financiers, government, and the community. Outline a strategy for achieving organizational goals, from action plans and internal controls to performance measurement and corporate disclosure."
export const e12_4_2: Element = {
  id: "12.4.2", level: 3, parent: E12_4,
  pcf_id: 11045,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: GovernanceSummaryDocument, type: "compiled", place: "inside" },
    { record: ChangeGovernanceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: DecisionRights, place: "inside" },
    { record: Delegation, place: "inside" },
    { record: FounderAgreement, place: "inside" },
    { record: Board, place: "inside" },
    { record: Ownership, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GovernanceRecordChanged },
    { kind: "schedule", ref: GovernanceDisclosureDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_5_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_3_3,"kind":"control"},{"to":E8_3_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E9_7_2,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E13_2_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_2_2,"kind":"control"},{"to":E4_2_1,"kind":"control"},{"to":E4_2_3,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
