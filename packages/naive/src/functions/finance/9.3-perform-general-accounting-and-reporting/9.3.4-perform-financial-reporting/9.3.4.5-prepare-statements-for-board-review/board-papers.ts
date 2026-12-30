// 9.3.4.5: puts each statement that is ready for review before the next meeting of the board, and says what the board will ask about.
import type { Facts } from "../../../../../engine/program/program.ts";
import { BoardMeeting } from "../../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../../records/types/board.record.ts";
import { FinancialStatement } from "../../../../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { requestOf, type Guarded, type Want } from "../../../asks-for-records.ts";
import { forEachOne, listed, sum, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { booked, currenciesIn, gapBetween, monthOf, type Entry } from "../../../the-books.ts";
import { movesOf } from "../reports-owed.ts";

type Statement = Kept<FinancialStatement>;
const MOST_SHOWN = 5;
/** The board that decides. One that only advises has nothing to approve. */
const formalBoard = (f: Facts) => kept(f, Board).flatMap((r) => r.value.boards).find((b) => b.kind === "formal");
const nextMeeting = (f: Facts): Kept<BoardMeeting> | undefined => kept(f, BoardMeeting)
  .filter((m) => (m.value.status ?? "proposed") === "proposed" && m.value.kind !== "committee" && m.value.held_on >= f.today && (m.value.board === undefined || m.value.board === formalBoard(f)?.id))
  .toSorted((a, b) => a.value.held_on.localeCompare(b.value.held_on))[0];
const inReview = (f: Facts): readonly Statement[] => kept(f, FinancialStatement).filter((s) => s.value.status === "in-review" && s.value.view !== "management");
/** The adjustments booked in the month the statement ends, the largest first within one currency. */
const adjustments = (f: Facts, s: Statement): readonly { readonly entry: Entry; readonly amount: number; readonly currency: string }[] =>
  booked(f).filter((e) => e.value.source === "adjustment" && monthOf(e) === s.value.period_end.slice(0, 7)).map((entry) => ({ entry, amount: sum(entry.value.lines.map((l) => l.debit?.value ?? 0)), currency: currenciesIn(entry.value.lines).join(" and ") })).toSorted((a, b) => a.currency.localeCompare(b.currency) || b.amount - a.amount);
/** The largest adjustments, or the largest in each currency when there is more than one. */
const largest = (f: Facts, s: Statement): Readonly<Record<string, unknown>> => {
  const all = adjustments(f, s), currencies = [...new Set(all.map((a) => a.currency))], of = (c: string) => Object.fromEntries(all.filter((a) => a.currency === c).slice(0, MOST_SHOWN).map(({ entry, amount }) => [entry.id, amount]));
  return currencies.length > 1 ? Object.fromEntries(currencies.map((c) => [c, of(c)])) : of(currencies[0] ?? "");
};
/** What the board would ask about and nobody has answered yet. */
const unexplained = (f: Facts, s: Statement): readonly string[] => [
  ...s.value.figures.filter((x) => x.prior_amount && x.prior_amount.value !== x.amount.value && !x.explanation).map((x) => `why ${x.line} moved in financial-statement ${s.id}`),
  ...adjustments(f, s).filter(({ entry }) => !entry.value.explanation).map(({ entry }) => `the reason for the adjustment in journal-entry ${entry.id}`),
];
const readyFor = (f: Facts): readonly Statement[] => inReview(f).filter((s) => !unexplained(f, s).length);
const seated = (f: Facts): readonly string[] => (formalBoard(f)?.seats ?? []).flatMap((s) => s.person ?? []);

export const missingForTheBoard = (f: Facts): readonly string[] => {
  const meeting = nextMeeting(f);
  return [
    ...(inReview(f).length ? inReview(f).flatMap((s) => unexplained(f, s)) : ["a financial-statement that is in review"]),
    ...(seated(f).length ? [] : ["a board that decides, with somebody on it"]),
    ...(!meeting ? ["the next board-meeting"] : meeting.value.notice_sent ? [] : [`the day the notice of board-meeting ${meeting.id} was sent`]),
  ];
};
const paper = (f: Facts, s: Statement, day: string): Want => {
  const empty = (formalBoard(f)?.seats ?? []).filter((x) => !x.person), approves = formalBoard(f)?.reserved_matters?.some((m) => /account|statement|financial/i.test(m));
  return { type: BoardMeeting, subject: { type: FinancialStatement, id: s.id }, basis: [s.id], about: [
    `Put the ${s.value.kind} statement${s.value.entity ? ` of ${s.value.entity}` : ""} for the period to ${s.value.period_end} before the board on ${day}, to look at${approves ? " and to approve" : ""}.`,
    `The papers go to ${listed(seated(f))}.`, ...empty.map((x) => `The seat ${x.id} is empty.`),
  ].join(" ") };
};
export const boardPapers: Guarded = {
  from: "9.3.4.5", types: [BoardMeeting], reads: [FinancialStatement, Board, BoardMeeting, JournalEntry],
  ready: goodEnough({
    says: "a financial-statement is in review and explained, and the board has a meeting it was told of", needs: [FinancialStatement, Board, BoardMeeting, JournalEntry],
    lacking: missingForTheBoard, opens: (f) => readyFor(f).length > 0 && seated(f).length > 0 && Boolean(nextMeeting(f)?.value.notice_sent),
  }),
  wants: (f) => { const day = nextMeeting(f)?.value.held_on; return day ? readyFor(f).map((s) => paper(f, s, day)) : []; },
  // The statement was taken back, or no board that decides is left.
  over: (r, f) => !formalBoard(f) || !kept(f, FinancialStatement).some((s) => requestOf({ type: BoardMeeting, subject: { type: FinancialStatement, id: s.id } }) === r.id && s.value.status !== "retired" && s.value.status !== "superseded"),
};
export const boardFigures = (f: Facts): Figures => {
  const statements = readyFor(f), each = (figure: (_s: Statement) => unknown) => forEachOne(statements, (s) => s.id, figure);
  return {
    "How far each main figure moved from last year": each((s) => movesOf(s.value.figures, gapBetween)),
    "The largest adjustments at the period end": each((s) => largest(f, s)),
  };
};
