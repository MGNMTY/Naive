import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Board } from "../../../../../records/types/records.d.ts";
import { readRecord } from "../../../what-the-rules-read.ts";

/** The test of "the venture has a board recorded in its board record". */
export const hasABoard = Effect.fn("hasABoard")(function* (ctx: StepContext) {
  const record = yield* readRecord<Board>(ctx.dir, "governance/board.json");
  const boards = Array.isArray(record?.boards) ? record.boards : [];
  if (!boards.length) return { holds: false, why: "the board record holds no board, so no board reads these statements" };
  const named = boards.map((b) => `${b.id} (${b.kind}, ${b.seats.length} seat${b.seats.length === 1 ? "" : "s"})`).join(", ");
  return { holds: true, why: `the board record holds ${boards.length} board${boards.length === 1 ? "" : "s"}: ${named}` };
});

/** The rule element 9.3.4.5 runs. */
export const boardStatementsRule: CodeStep = { element: "9.3.4.5", from: "finance/9-3-4-perform-financial-reporting", step: "board-statements", kind: "test", run: hasABoard };
