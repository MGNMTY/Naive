// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CivicSpendRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { CivicProgramSupportRequested, PoliticalRiskRecorded } from "../../metamodel/owed-triggers.ts";
import { AdvocacyPosition } from "../../../records/types/advocacy-position.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 11068, name: "Promote political stability"
// APQC PCF 8.0, element 11068, definition: "Promoting political security and stability in the regions where the organization conducts business. Encourage political stability in the regions where the organization operates. Support civic programs, citizen engagement, connection platforms, etc."
export const e12_5_3: Element = {
  id: "12.5.3", level: 3, parent: E12_5,
  pcf_id: 11068,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.59), content: proposed("promote", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: AdvocacyPosition, type: "stored", place: "inside" },
    { record: CivicSpendRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Values, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PoliticalRiskRecorded },
    { kind: "request", ref: CivicProgramSupportRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
