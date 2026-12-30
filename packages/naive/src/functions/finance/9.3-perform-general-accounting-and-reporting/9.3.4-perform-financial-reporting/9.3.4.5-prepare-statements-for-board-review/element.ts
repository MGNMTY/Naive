import { E9_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BoardFinancialPackDocument, FinanceAgent } from "../../../../shared/owed.ts";
import { BoardMeeting } from "../../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../../records/types/board.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10841, name: "Prepare statements for board review"
// APQC PCF 8.0, element 10841, definition: "Preparing a draft of financial statements for the board to review before they are sent to the auditor."
// Ours, printed from the slots below, name: "Prepare the report on the financial picture the board will review"
// Ours, printed from the slots below, definition: "Prepare the report on the financial picture the board will review, so that its readers know how the financial picture the board will review stands, and can trust the figures without asking again. Who reads it is stated by the board record. What they decide with it is stated by the board record. The period it covers is stated by the board financial pack record. What it says is stated by the board financial pack record. Its figures come from the financial statement record and the goal record. When it is due is stated by the board meeting record. Who stands behind it is stated by the publication policy record. It starts when the financial statement record is written. It reads the financial statement, board, board meeting, journal entry and goal records. It is held to the publication policy record. The finance agent performs it. It writes the request record. It compiles board financial pack."
export const e9_3_4_5: Element = {
  id: "9.3.4.5", level: 4, parent: E9_3_4,
  pcf_id: 10841,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Board, words: "the financial picture the board will review" }, {
    readers: proposed({ record: Board }, TEMPLATE_DRAFT),
    decides: proposed({ record: Board }, TEMPLATE_DRAFT),
    period: proposed({ record: BoardFinancialPackDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: BoardFinancialPackDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FinancialStatement }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ record: BoardMeeting }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BoardFinancialPackDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialStatement, place: "inside" },
    { record: Board, place: "inside" },
    { record: BoardMeeting, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E9_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for the board to review", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
