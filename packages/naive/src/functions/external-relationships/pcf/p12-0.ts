// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_2_1_3, E12_2_3_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RelationshipReviewComputation = owed("relationship-review", "computation", "a computation with no module yet");
const MeetingObligation = owed("meeting-obligation", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10012, name: "Manage External Relationships"
// APQC PCF 8.0, element 10012, definition: "Fostering external relationships with stakeholders of the entity, including investors, government and industry, the board of directors, and the general public. This is not related to customer management."
// Ours, printed from the slots below, name: "Manage the relationship with outside parties that are not customers"
// Ours, printed from the slots below, definition: "Manage the relationship with outside parties that are not customers, so that outside parties that are not customers and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the stakeholder agreement record, the obligation record and the meeting obligation record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the meeting record and the disclosure record. How it stands now is seen from the relationship record, relationship review, which activity 12.2.1.3 computes and relationship review, which activity 12.2.3.2 computes."
export const e12: Element = {
  id: "12.0", level: 1, parent: BUSINESS,
  pcf_id: 10012,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "outside parties that are not customers" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed([{ record: StakeholderAgreement }, { record: Obligation }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Disclosure }], TEMPLATE_DRAFT),
    health: proposed([{ record: Relationship }, { computed: RelationshipReviewComputation, from: E12_2_1_3 }, { computed: RelationshipReviewComputation, from: E12_2_3_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
