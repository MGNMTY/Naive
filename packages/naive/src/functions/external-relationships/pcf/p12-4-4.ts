// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E12_4, E12_4_4 } from "./handles.ts";
import { E10_4_7, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E9_5_3 } from "../../finance/pcf/handles.ts";
import { E8_3_8, E8_4_3, E8_6_5, E8_7_6 } from "../../it/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BoundaryComplianceStatusComputation } from "../../metamodel/owed-computations.ts";
import { BoundaryComplianceStatus, MeetingObligation } from "../../metamodel/owed-records.ts";
import { CloseTheGapRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { FilingDue, MeetingObligationOccurrenceDue, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11047, name: "Ensure compliance"
// APQC PCF 8.0, element 11047, definition: "Ensuring the organization's compliance position. Validate compliance with different statutes, regulatory directions, and legal principles (using Establish compliance framework and policies [17468]). Coordinate with compliance and risk management personnel."
export const e12_4_4: Element = {
  id: "12.4.4", level: 3, parent: E12_4,
  pcf_id: 11047,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("comply", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: BoundaryComplianceStatus, type: "computed", place: "inside", by: BoundaryComplianceStatusComputation },
    { record: CloseTheGapRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Filing, place: "inside" },
    { record: MeetingObligation, place: "inside" },
    { record: Disclosure, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: MeetingObligationOccurrenceDue },
    { kind: "schedule", ref: FilingDue },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E10_4_7,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_4_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_5_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11053, name: "Plan and initiate compliance program"
// APQC PCF 8.0, element 11053, definition: "Employing an internal system or process to identify and reduce the risk of breaching the Competition and Consumer Act 2010. Remedy any breach. Create a culture of compliance. Design compliance programs."
export const e12_4_4_1: Element = {
  id: "12.4.4.1", level: 4, parent: E12_4_4,
  pcf_id: 11053,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CloseTheGapRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: BoundaryComplianceStatus, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify and reduce the risk of breaching the Competition and Consumer Act 2010", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11054, name: "Execute compliance program"
// APQC PCF 8.0, element 11054, definition: "Implementing the established compliance program in order to meet the government laws and regulations. Create a compliance team that scrutinizes the rules set out by government bodies such as the Securities and Exchange Commission."
export const e12_4_4_2: Element = {
  id: "12.4.4.2", level: 4, parent: E12_4_4,
  pcf_id: 11054,
  verb: { generic: hole("not derived yet"), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BoundaryComplianceStatus, type: "computed", place: "inside", by: BoundaryComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Filing, place: "inside" },
    { record: MeetingObligation, place: "inside" },
    { record: Disclosure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the government laws", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
