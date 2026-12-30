// 9.3.4.5: the statement for 2025 is drafted and the board meets in March, so the board is asked to look at it and approve it.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { BoardMeeting } from "../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const MOVES = "How far each main figure moved from last year", LARGEST = "The largest adjustments at the period end";
const usd = (value: number) => ({ value, currency: "USD" });
const sales = (value: number, explanation?: string) => ({ figures: [{ line: "Sales", amount: usd(value), prior_amount: usd(10000), ...(explanation ? { explanation } : {}) }] });
const statement = rec(FinancialStatement, { id: "test-year-statement", kind: "profit-or-loss", status: "in-review", period_start: "2025-01-01", period_end: "2025-12-31", currency: "USD", entity: "test-business", ...sales(12000, "Two test shops opened") });
const boards = (second: string | null) => [{ id: "test-board", kind: "formal" as const, meets: "quarterly" as const, reserved_matters: ["Approve the yearly accounts"], seats: [
  { id: "founder-seat", person: "test-founder", type: "founder" as const, appointed_by: "test-founder" }, { id: "outside-seat", person: second, type: "independent" as const, appointed_by: "test-founder" },
] }];
const board = rec(Board, { updated: "2026-01-10", boards: boards("test-director") });
const meeting = rec(BoardMeeting, { id: "test-spring-meeting", status: "proposed", board: "test-board", kind: "regular", held_on: "2026-03-20", notice_sent: "2026-02-27" });
const lines = (amount: number) => ({ lines: [{ account: "test-doubtful-debts", debit: usd(amount) }, { account: "test-receivables", credit: usd(amount) }] });
const entry = rec(JournalEntry, { id: "test-doubtful-debt-entry", status: "issued", entry_date: "2025-12-31", period: "2025-12", source: "adjustment", adjustment_kind: "accrual", memo: "Test debt that may not be paid", explanation: "The test cafe has closed", ...lines(500) });
const ask = (day: string, to: string): Rec => rec(Request, {
  id: requestIdFor(BoardMeeting, { type: FinancialStatement, id: "test-year-statement" }), wants: "board-meeting", about: `Put the profit-or-loss statement of test-business for the period to 2025-12-31 before the board on ${day}, to look at and to approve. ${to}`,
  from: "9.3.4.5", basis: ["test-year-statement"], raised: "2026-03-02", status: "requested",
});
const BOTH = "The papers go to test-founder and test-director.";
const says = { [MOVES]: { Sales: { money: 2000, percent: 20 } }, [LARGEST]: { "test-doubtful-debt-entry": 500 } };

export const example: Example = {
  business: [statement, board, meeting, entry],
  then: { leaves: [ask("2026-03-20", BOTH)], says },
  missing: [{ input: FinancialStatement, set: null }, { input: Board, set: null }, { input: BoardMeeting, set: null }, { input: JournalEntry, set: null }],
  notGoodEnough: [
    { input: FinancialStatement, set: sales(12000), when: "a figure moved and has no reason" },
    { input: Board, set: { boards: boards(null) }, when: "a seat on the board is empty", then: { leaves: [ask("2026-03-20", "The papers go to test-founder. The seat outside-seat is empty.")], says } },
    { input: BoardMeeting, set: { notice_sent: undefined }, when: "no notice of the meeting was sent" },
    { input: JournalEntry, set: { explanation: undefined }, when: "an adjustment has no reason" },
  ],
  changed: [
    { input: FinancialStatement, set: sales(13000, "Three test shops opened"), then: { leaves: [], says: { ...says, [MOVES]: { Sales: { money: 3000, percent: 30 } } } } },
    { input: Board, set: { boards: boards("test-new-director") }, then: { leaves: [ask("2026-03-20", "The papers go to test-founder and test-new-director.")], says } },
    { input: BoardMeeting, set: { held_on: "2026-03-27" }, then: { leaves: [ask("2026-03-27", BOTH)], says } },
    { input: JournalEntry, set: lines(700), then: { leaves: [], says: { ...says, [LARGEST]: { "test-doubtful-debt-entry": 700 } } } },
  ],
  takenBack: [
    { input: FinancialStatement, set: { status: "retired" } },
    { input: Board, set: { boards: [] } },
    { input: BoardMeeting, set: { status: "cancelled" } },
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [ask("2026-03-20", BOTH)], says: { ...says, [LARGEST]: {} } } },
  ],
  answered: [{ record: Request, set: { status: "approved" }, input: BoardMeeting, change: { held_on: "2026-03-27" }, leaves: [] }],
};
