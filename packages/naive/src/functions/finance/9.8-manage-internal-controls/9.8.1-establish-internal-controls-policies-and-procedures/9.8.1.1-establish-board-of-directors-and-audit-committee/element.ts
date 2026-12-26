import { E9_8_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrganizationStructure } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { BoardMeeting } from "../../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../../records/types/board.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10914, name: "Establish board of directors and audit committee"
// APQC PCF 8.0, element 10914, definition: "Establishing board of directors and auditing committee in order to assign roles and responsibilities for internal controls."
// Ours, printed from the slots below, name: "Propose the organization structure for the board and the group that oversees audits"
// Ours, printed from the slots below, definition: "Propose the organization structure for the board and the group that oversees audits, so that everyone in the board and the group that oversees audits knows whom they work with, who decides and where to turn. The groups are stated by a request to establish the board and audit committee that activity 9.8.1.1 raises and the board record. Who answers to whom is stated by nothing, because the board record says who fills each seat but not who answers to whom. The roles in each group are stated by the board record. How the groups work together is stated by the board meeting record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the board, people and obligation records. It is held to the decision rights record. The founder performs it. It raises a request to establish the board and audit committee."
export const e9_8_1_1: Element = {
  id: "9.8.1.1", level: 4, parent: E9_8_1,
  pcf_id: 10914,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: Board, words: "the board and the group that oversees audits" }, {
    units: proposed([{ record: Request }, { record: Board }, { record: OrgUnit }], TEMPLATE_DRAFT),
    lines: proposed({ none: "the board record says who fills each seat but not who answers to whom" }, TEMPLATE_DRAFT),
    roles: proposed({ record: Board }, TEMPLATE_DRAFT),
    together: proposed({ record: BoardMeeting }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Board, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Request, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_8_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("assign roles", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
