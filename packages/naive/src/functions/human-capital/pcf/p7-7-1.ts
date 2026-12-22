// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_3_4, E7_5_3, E7_6_1, E7_7, E7_7_8 } from "./handles.ts";
import { E13_7_1, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E1_1_3 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { HrReportDocument } from "../../metamodel/owed-documents.ts";
import { HrObjectiveRealization } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { HrReportRequested, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10522, name: "Manage reporting processes"
// APQC PCF 8.0, element 10522, definition: "Providing information and reports regarding employees to management."
export const e7_7_1: Element = {
  id: "7.7.1", level: 3, parent: E7_7,
  pcf_id: 10522,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: HrReportDocument, type: "compiled", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "request", ref: HrReportRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E7_6_1,"kind":"input"},{"to":E7_5_3,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E1_1_3,"kind":"input"},{"to":E7_3_4,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
