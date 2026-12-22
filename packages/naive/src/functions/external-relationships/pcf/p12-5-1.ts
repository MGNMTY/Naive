// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementProgram = owed("engagement-program", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CommunityProfileApproved = owed("community-profile-approved", "trigger", "an event with no module yet", "the community profile is approved");
const CommunityProgramRoundDue = owed("community-program-round-due", "trigger", "a schedule with no module yet", "a community program's round falls due");

// APQC PCF 8.0, element 11066, name: "Manage community relations"
// APQC PCF 8.0, element 11066, definition: "Developing and administering community relations. Establish business connections with the people constituting the environment the organization operates in and draws resources from in order to foster mutual understanding, trust, and support. Create programs that promote the organization's image in a positive and community- oriented way."
// Ours, printed from the slots below, name: "Build and keep the relationship with the community the business works in"
// Ours, printed from the slots below, definition: "Build and keep the relationship with the community the business works in, so that the community the business works in and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by nothing, because nothing is signed with the community, so no promise to it is on record. Who speaks to them, and how often, is stated by the relationship record and the engagement program record. What has passed between them is stated by the meeting record and the interaction record. How it stands now is seen from the relationship record. It starts when the community profile is approved or a community program's round falls due. It reads the stakeholder profile, values, marketing message, goal and strategy brief records. It is held to the publication policy record. The external relationships agent performs it. It writes the relationship, engagement program and meeting records."
export const e12_5_1: Element = {
  id: "12.5.1", level: 3, parent: E12_5,
  pcf_id: 11066,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("build and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "the community the business works in" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ none: "nothing is signed with the community, so no promise to it is on record" }, TEMPLATE_DRAFT),
    contact: proposed([{ record: Relationship }, { record: EngagementProgram }], TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Interaction }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("foster mutual understanding", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
