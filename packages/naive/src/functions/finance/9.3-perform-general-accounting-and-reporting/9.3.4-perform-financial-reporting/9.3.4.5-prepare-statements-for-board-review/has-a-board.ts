import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Board } from "../../../../../records/types/records.d.ts";
import { readRecord } from "../../../what-the-rules-read.ts";

/** The test of "the business has a board, or nobody has said whether it has". An empty board record says that it has none. */
export const hasABoard = Effect.fn("hasABoard")(function* (ctx: StepContext) {
  const record = yield* readRecord<Board>(ctx.dir, "governance/board.json");
  if (!record) return { holds: true, why: "nobody has said whether the business has a board, so it is asked" };
  const boards = Array.isArray(record.boards) ? record.boards : [];
  if (!boards.length) return { holds: false, why: "the board record holds no board, so no board reads these statements" };
  const named = boards.map((b) => `${b.id} (${b.kind}, ${b.seats.length} seat${b.seats.length === 1 ? "" : "s"})`).join(", ");
  return { holds: true, why: `the board record holds ${boards.length} board${boards.length === 1 ? "" : "s"}: ${named}` };
});

/** The rule element 9.3.4.5 runs. */
export const boardStatementsRule: CodeStep = { element: "9.3.4.5", from: "finance/9-3-4-perform-financial-reporting", step: "board-statements", kind: "test", run: hasABoard };
