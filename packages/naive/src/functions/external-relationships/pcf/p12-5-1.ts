// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EngagementProgram, Relationship, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { CommunityProfileApproved, CommunityProgramRoundDue } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 11066, name: "Manage community relations"
// APQC PCF 8.0, element 11066, definition: "Developing and administering community relations. Establish business connections with the people constituting the environment the organization operates in and draws resources from in order to foster mutual understanding, trust, and support. Create programs that promote the organization's image in a positive and community- oriented way."
export const e12_5_1: Element = {
  id: "12.5.1", level: 3, parent: E12_5,
  pcf_id: 11066,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: EngagementProgram, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Values, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategyBrief, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CommunityProfileApproved },
    { kind: "schedule", ref: CommunityProgramRoundDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("foster mutual understanding", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
