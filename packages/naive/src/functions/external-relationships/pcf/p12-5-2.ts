// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const JournalistFound = owed("journalist-found", "trigger", "an event with no module yet", "a journalist is found");
const JournalistQuestionAsked = owed("journalist-question-asked", "trigger", "a request with no module yet", "a journalist asks a question");
const OutletFound = owed("outlet-found", "trigger", "an event with no module yet", "a media outlet is found");
const OutletQuestionAsked = owed("outlet-question-asked", "trigger", "a request with no module yet", "a media outlet asks a question");
const PressReleaseDue = owed("press-release-due", "trigger", "a schedule with no module yet", "a press release is due");

// APQC PCF 8.0, element 11067, name: "Manage media relations"
// APQC PCF 8.0, element 11067, definition: "Developing and managing relations with media. Develop connections with journalists to solicit critical, third-party endorsements for a product, issue, service, or organization."
// Ours, printed from the slots below, name: "Build and keep the relationship with the press"
// Ours, printed from the slots below, definition: "Build and keep the relationship with the press, so that the press and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by nothing, because nothing is signed with a journalist or an outlet, so no promise to one is on record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the meeting record, the disclosure record and the interaction record. How it stands now is seen from the relationship record. It starts when a media outlet is found, a journalist is found, a media outlet asks a question, a journalist asks a question or a press release is due. It reads the stakeholder profile, marketing message, product, competitor and press release records. It is held to the publication policy record. The external relationships agent performs it. It writes the relationship, meeting and disclosure records."
export const e12_5_2: Element = {
  id: "12.5.2", level: 3, parent: E12_5,
  pcf_id: 11067,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("build and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "the press" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ none: "nothing is signed with a journalist or an outlet, so no promise to one is on record" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Disclosure }, { record: Interaction }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: PressRelease, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: OutletFound },
    { kind: "event", ref: JournalistFound },
    { kind: "request", ref: OutletQuestionAsked },
    { kind: "request", ref: JournalistQuestionAsked },
    { kind: "schedule", ref: PressReleaseDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to solicit critical , third - party endorsements for a product , issue , service , or organization", DEFINITION_CUE, 0.95),
  arrows: derived(readersOfWhatItWrites),
};
