// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12, E12_2_1_3, E12_2_3_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RelationshipReviewComputation = owed("relationship-review", "computation", "a computation with no module yet");
const ResponsibleExecutiveDecision = owed("responsible-executive", "decision", "a decision kind with no module yet", "responsible executive");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11011, name: "Manage government and industry relationships"
// APQC PCF 8.0, element 11011, definition: "Creating and maintaining relationships with government and industry representatives."
// Ours, printed from the slots below, name: "Manage the relationship with government and industry bodies"
// Ours, printed from the slots below, definition: "Manage the relationship with government and industry bodies, so that government and industry bodies and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the obligation record and the stakeholder agreement record. Who speaks to them, and how often, is stated by the relationship record and the responsible executive decision. What has passed between them is stated by the meeting record and the interaction record. How it stands now is seen from relationship review, which activity 12.2.1.3 computes and relationship review, which activity 12.2.3.2 computes. It starts when a rule that affects the business is named by an obligation or a risk, an authority that affects the business is named by an obligation or a risk, a relationship's review falls due, an agency the business must deal with is named, an audit inquiry is routed to External relationships, a meeting with an agency falls due, a trade group is proposed, a membership's renewal falls due, a membership's review shows it no longer serves its purpose, a rule that affects the business is proposed, a rule that affects the business is changing or an advocacy position's reporting period ends. It reads the people, audit, audit finding, filing, budget, money summary, stakeholder profile, stakeholder agreement, obligation, risk, industry anatomy, goal and values records. It is held to the delegation, publication policy and decision rights records. The external relationships agent performs it. It writes the meeting, engagement program, disclosure, relationship and advocacy position records. It records the responsible executive, join, keep or leave and take a position decisions. It raises a request to record the obligation, an audit evidence request, a membership agreement and fee request and a registration filing and spend request. It computes relationship review. It compiles audit inquiry response."
export const e12_2: Element = {
  id: "12.2", level: 2, parent: E12,
  pcf_id: 11011,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "government and industry bodies" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Obligation }, { record: StakeholderAgreement }], TEMPLATE_DRAFT),
    contact: proposed([{ record: Relationship }, { decision: ResponsibleExecutiveDecision }], TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Interaction }], TEMPLATE_DRAFT),
    health: proposed([{ computed: RelationshipReviewComputation, from: E12_2_1_3 }, { computed: RelationshipReviewComputation, from: E12_2_3_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
