// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_4 } from "./handles.ts";
import { NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { GrievanceOutcomeDecision } from "../../metamodel/owed-decisions.ts";
import { EmployeeCase } from "../../metamodel/owed-records.ts";
import { LegalMatterRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { GrievanceRaised } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10531, name: "Manage employee grievances"
// APQC PCF 8.0, element 10531, definition: "Taking care or resolving any complaint raised by an employee by procedures provided for in a collective agreement, an employment contract, or by other mechanisms established by an employer."
export const e7_4_4: Element = {
  id: "7.4.4", level: 3, parent: E7_4,
  pcf_id: 10531,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: EmployeeCase, type: "stored", place: "inside" },
    { record: GrievanceOutcomeDecision, type: "stored", place: "inside" },
    { record: LegalMatterRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: GrievanceRaised }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
