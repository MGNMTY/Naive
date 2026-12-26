// What activity 11.1.1.5 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { Board } from "../../../../../records/types/board.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_1_5 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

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
  work: () => Effect.fail(notBuilt(E11_1_1_5)),
};
