// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_8 } from "./handles.ts";
import { E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EmployeeCommunication } from "../../metamodel/owed-records.ts";
import { SendEmployeeMessageRequest } from "../../metamodel/owed-requests.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { PlannedMessageDue } from "../../metamodel/owed-triggers.ts";
import { InternalTerms } from "../../../records/types/internal-terms.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 10532, name: "Deliver employee communications"
// APQC PCF 8.0, element 10532, definition: "Implementing the communication plan for employees. Initiate dialogues and engagement by monitoring the exchange of ideas and opinions, the development of personal relationships, etc."
export const e7_8_3: Element = {
  id: "7.8.3", level: 3, parent: E7_8,
  pcf_id: 10532,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SendEmployeeMessageRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: EmployeeCommunication, place: "inside" }], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PlannedMessageDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
