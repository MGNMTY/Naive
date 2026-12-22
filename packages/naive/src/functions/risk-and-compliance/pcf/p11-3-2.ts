// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_3, E11_3_1, E11_3_6 } from "./handles.ts";
import { E13_4_1, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EngageExpertRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { CorrectiveActionNeedsSkill, FounderAskedForExpert } from "../../metamodel/owed-triggers.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 11202, name: "Contact and confer with experts"
// APQC PCF 8.0, element 11202, definition: "Discussing and soliciting advice from experts for in order to incorporate their suggestion (regarding Create remediation plans [11201])."
export const e11_3_2: Element = {
  id: "11.3.2", level: 3, parent: E11_3,
  pcf_id: 11202,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("contact", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CorrectiveAction, type: "stored", place: "inside" },
    { record: EngageExpertRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: CorrectiveAction, place: "inside" }], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CorrectiveActionNeedsSkill },
    { kind: "request", ref: FounderAskedForExpert },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("incorporate their suggestion ( regarding Create remediation plans [ 11201 ] )", DEFINITION_CUE, 0.83),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
