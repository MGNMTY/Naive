// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E12 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { BoardMeeting } from "../../../records/types/board-meeting.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11012, name: "Manage relations with board of directors"
// APQC PCF 8.0, element 11012, definition: "Maintaining relations with representatives of the stockholders. Establish corporate management-related policies and to make decisions on major company issues. Implement practices designed to engender communication, trust, and cooperation."
// Ours, printed from the slots below, name: "Manage the relationship with the board of directors"
// Ours, printed from the slots below, definition: "Manage the relationship with the board of directors, so that the board of directors and the business both keep getting what they stay for. The other side is stated by the board record. What the business gets from it is stated by the board record. What the business owes them is stated by the board record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the board meeting record and the disclosure record. How it stands now is seen from the relationship record. It starts when Finance closes a period's statements, a release of the financial results falls due, an audit finding is recorded or a board meeting falls due. It reads the financial statement, money summary, budget, goal, ownership, audit finding, audit, risk and board records. It is held to the decision rights and publication policy records. The external relationships agent performs it. It writes the relationship and disclosure records. It raises a period's statements request and a remediation request. It compiles financial results report and audit findings report."
export const e12_3: Element = {
  id: "12.3", level: 2, parent: E12,
  pcf_id: 11012,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Board, words: "the board of directors" }, {
    party: proposed({ record: Board }, TEMPLATE_DRAFT),
    gives: proposed({ record: Board }, TEMPLATE_DRAFT),
    owed: proposed({ record: Board }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed([{ record: BoardMeeting }, { record: Disclosure }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to engender communication , trust , and cooperation", DEFINITION_CUE, 0.97),
  arrows: derived(readersOfWhatItWrites),
};
