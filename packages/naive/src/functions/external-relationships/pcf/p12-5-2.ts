// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { Relationship, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { JournalistFound, JournalistQuestionAsked, OutletFound, OutletQuestionAsked, PressReleaseDue } from "../../metamodel/owed-triggers.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 11067, name: "Manage media relations"
// APQC PCF 8.0, element 11067, definition: "Developing and managing relations with media. Develop connections with journalists to solicit critical, third-party endorsements for a product, issue, service, or organization."
export const e12_5_2: Element = {
  id: "12.5.2", level: 3, parent: E12_5,
  pcf_id: 11067,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("to solicit critical , third - party endorsements for a product , issue , service , or organization", DEFINITION_CUE, 0.95),
  arrows: hole("not derived yet"),
};
