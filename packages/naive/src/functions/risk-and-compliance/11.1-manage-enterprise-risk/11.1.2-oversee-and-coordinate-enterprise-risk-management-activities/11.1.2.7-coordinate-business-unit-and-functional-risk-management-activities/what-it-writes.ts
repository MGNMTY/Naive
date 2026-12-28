// What activity 11.1.2.7 writes: a request a quarter to each function that carries a live risk, to look at its risks again.

import { Effect } from "effect";
import { Department } from "../../../../../records/types/department.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_7 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { firstDayOfQuarter, nothing, quarterOf, requests } from "../../../what-the-rules-share.ts";
import { liveRisks } from "../what-the-findings-share.ts";

export const askEachFunctionForItsRisks: WhatItWrites = {
  element: E11_1_2_7,
  does: "Asks once a quarter for the live risks of each function to be looked at again, one request for each function, when more than one has any.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [Risk, Request],
  inputs: {
    missing: "With no live risk that names a function it writes nothing.",
    poor: "A risk that names no function belongs to the business as a whole. It is left out of these requests and does not count as a function.",
    changed: "A risk moved to another function counts there from the next quarter. The request already raised is not rewritten.",
    taken_back: "A closed risk is left out, and a function left with none is not asked.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const live = yield* liveRisks(facts), quarter = yield* quarterOf(facts.today), due = yield* firstDayOfQuarter(facts.today);
    const functions = [...new Set(live.flatMap((r) => r.functions ?? []))];
    if (functions.length < 2) return yield* nothing(`${functions.length ? `only ${functions.join()} carries` : "no function carries"} a live risk, so there is nothing to coordinate`);
    return yield* requests(facts, E11_1_2_7, functions.map((name) => {
      const its = live.filter((r) => r.functions?.includes(name));
      return { wants: Risk, on: { type: Department, id: name }, due, basis: its.map((r) => `risk/${r.id}`),
        about: `Look again at the ${its.length} live risk${its.length === 1 ? "" : "s"} of the ${name} function for ${quarter}, and say what has changed.` };
    }));
  }),
};
