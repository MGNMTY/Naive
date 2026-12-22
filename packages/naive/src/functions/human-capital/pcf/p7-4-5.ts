// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { E13_9_2 } from "../../capabilities/pcf/handles.ts";
import { E12_2_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1 } from "../../it/pcf/handles.ts";
import { E11_1_1, E11_1_2, E11_1_3, E11_2_1, E11_2_2, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_1_1, E1_1_4, E1_2_2, E1_2_3 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EmploymentObligationsComputation } from "../../metamodel/owed-computations.ts";
import { EmploymentObligations } from "../../metamodel/owed-records.ts";
import { EmploymentObligationRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { ObligationSourceChanged, PersonHiredInNewPlace } from "../../metamodel/owed-triggers.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21437, name: "Monitor legal and regulatory environment"
// APQC PCF 8.0, element 21437, definition: "Awareness of the employee legislature that is in place for the organization. The regulatory environment could include areas, regions, countries, or technologies (around AI, for example)."
export const e7_4_5: Element = {
  id: "7.4.5", level: 3, parent: E7_4,
  pcf_id: 21437,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.49), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: EmploymentObligationRequest, type: "stored", place: "inside" },
    { record: EmploymentObligations, type: "computed", place: "inside", by: EmploymentObligationsComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonHiredInNewPlace },
    { kind: "event", ref: ObligationSourceChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_2_1,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_1_1,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E11_1_3,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_9_2,"kind":"input"},{"to":E1_1_4,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
