// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_4 } from "./handles.ts";
import { NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SettleDefendOrDoNothingDecision } from "../../metamodel/owed-decisions.ts";
import { StakeholderAgreement } from "../../metamodel/owed-records.ts";
import { OpenTheDisputeMatterRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { DisputeRouted, LegalClaimRouted } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11050, name: "Resolve disputes and litigations"
// APQC PCF 8.0, element 11050, definition: "Resolving disputes or civil lawsuits internally or externally."
export const e12_4_7: Element = {
  id: "12.4.7", level: 3, parent: E12_4,
  pcf_id: 11050,
  verb: { generic: hole("not derived yet"), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SettleDefendOrDoNothingDecision, type: "stored", place: "inside" },
    { record: OpenTheDisputeMatterRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: LegalMatter, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: StakeholderAgreement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DisputeRouted },
    { kind: "event", ref: LegalClaimRouted },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
