// What activity 11.1.1.5 writes: one request a quarter to put the risks the business carries on the board's agenda, the largest expected loss first.

import { Effect } from "effect";
import { expectedLoss } from "./expected-loss.ts";
import { BoardMeeting } from "../../../../../records/types/board-meeting.record.ts";
import { Board } from "../../../../../records/types/board.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_1_5 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { firstDayOfQuarter, held, nothing, quarterOf, requests } from "../../../what-the-rules-share.ts";

/** Whether the record of the business's boards names one. */
export const hasBoard = (b: { readonly boards?: unknown }): boolean => Array.isArray(b.boards) && b.boards.length > 0;

/** The risks by the middle of their expected loss, the largest first. Two currencies are never compared, so each is ranked by itself. */
const byExpectedLoss = (risks: readonly Risk[]): Effect.Effect<readonly Risk[]> => Effect.sync(() =>
  risks.map((risk) => { const { low, high, currency } = expectedLoss(risk); return { risk, currency, middle: (low + high) / 2 }; })
    .toSorted((a, b) => a.currency.localeCompare(b.currency) || b.middle - a.middle).map((x) => x.risk));

export const putRiskBeforeTheBoard: WhatItWrites = {
  element: E11_1_1_5,
  does: "Asks once a quarter for the risks the business carries to go on the board's agenda, the largest expected loss first.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [Board, Risk, Request],
  inputs: {
    missing: "A business with no board owes nobody this report, so it writes nothing. With a board and no risk on the register it waits on one.",
    poor: "A risk marked emerging is listed after the ranked ones, and the request says how many are not understood well enough to rank.",
    changed: "A risk that changes after the request raises no second one that quarter, because the board reads the register as it stands on the day.",
    taken_back: "A closed risk is left out. When every risk is closed it writes nothing.",
  },
  work: Effect.fnUntraced(function* (facts) {
    if (!(yield* held(facts, Board)).some(hasBoard)) return yield* nothing("the business has no board, so nobody is owed this report");
    const register = yield* held(facts, Risk);
    if (!register.length) return yield* nothing("the risk register is empty", [{ type: Risk.id, why: "the board cannot look at the risks before one is on the register" }]);
    const live = register.filter((r) => r.status !== "closed");
    if (!live.length) return yield* nothing("every risk on the register is closed");
    const ranked = yield* byExpectedLoss(live.filter((r) => !r.emerging)), emerging = live.filter((r) => r.emerging);
    const listed = [...ranked, ...emerging], quarter = yield* quarterOf(facts.today), currencies = [...new Set(ranked.map((r) => r.impact.currency))];
    return yield* requests(facts, E11_1_1_5, [{
      wants: BoardMeeting, on: { type: Board, id: Board.id }, due: yield* firstDayOfQuarter(facts.today), basis: listed.map((r) => `${Risk.id}/${r.id}`),
      about: [
        `Put the risks the business carries on the board's agenda for ${quarter}, ${listed.length} in all, the largest expected loss first: ${listed.map((r) => r.title).join("; ")}.`,
        ...(currencies.length > 1 ? [`Their losses are in ${currencies.join(" and ")}, so each currency is ranked by itself.`] : []),
        `Not understood well enough to rank, and listed last: ${emerging.length}.`,
      ].join(" "),
    }]);
  }),
};
