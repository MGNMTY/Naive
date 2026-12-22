// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12 } from "./handles.ts";
import { DEFINITION_CUE, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementProgram = owed("engagement-program", "record-type", "the function views name it; its schema is not built");
const MeetingObligation = owed("meeting-obligation", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderAgreement = owed("stakeholder-agreement", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11010, name: "Build investor relationships"
// APQC PCF 8.0, element 11010, definition: "Creating a strategic management responsibility for integrating finance, communication, marketing, and securities law compliance. Allow the most effective two-way communication among the organization, the financial community, and other constituencies. Enlist the investor relations function to provide market intelligence to corporate management."
// Ours, printed from the slots below, name: "Build the relationship with lenders, shareholders and analysts"
// Ours, printed from the slots below, definition: "Build the relationship with lenders, shareholders and analysts, so that lenders, shareholders and analysts and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the stakeholder agreement record and the meeting obligation record. Who speaks to them, and how often, is stated by the relationship record and the engagement program record. What has passed between them is stated by the meeting record and the disclosure record. How it stands now is seen from the relationship record. It starts when a goal shows a funding need that debt could meet, a budget shows a funding need that debt could meet, a lender's reporting occurrence falls due, a lender's message is routed to External relationships, an analyst covering the market is found, an analyst covering the market asks for a briefing, a product change is due to be told to analysts, a strategy change is due to be told to analysts, an occurrence of a meeting obligation falls due, such as the monthly or quarterly update or the annual meeting, a shareholder's question is routed to External relationships or the ownership record gains a holder. It reads the budget, product, competitor, industry anatomy, market analysis, value proposition, shareholder list, ownership, money summary, financial statement, goal, vision, strategy brief, raise, stakeholder agreement and stakeholder profile records. It is held to the approved lender profile, publication policy, information rights in each agreement and decision rights records. The external relationships agent performs it. It writes the relationship, meeting obligation, meeting, engagement program and disclosure records. It raises a request to record the debt raise and facility, a market intelligence request and a request to answer the asks. It compiles lender packet, analyst briefing and board update."
export const e12_1: Element = {
  id: "12.1", level: 2, parent: E12,
  pcf_id: 11010,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "lenders, shareholders and analysts" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed([{ record: StakeholderAgreement }, { record: MeetingObligation }], TEMPLATE_DRAFT),
    contact: proposed([{ record: Relationship }, { record: EngagementProgram }], TEMPLATE_DRAFT),
    history: proposed([{ record: Meeting }, { record: Disclosure }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide market intelligence to corporate management", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
