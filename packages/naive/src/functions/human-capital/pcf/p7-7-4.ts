// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7_7 } from "./handles.ts";
import { NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { HrSystemConnectionRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { HrSystemAdded, HrSystemFailed } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 10525, name: "Manage human resource information systems"
// APQC PCF 8.0, element 10525, definition: "Administering and maintaining HR information systems that take care of activities related to HR, accounting, management, and payroll."
export const e7_7_4: Element = {
  id: "7.7.4", level: 3, parent: E7_7,
  pcf_id: 10525,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: HrSystemConnectionRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: HrSystemAdded },
    { kind: "event", ref: HrSystemFailed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
