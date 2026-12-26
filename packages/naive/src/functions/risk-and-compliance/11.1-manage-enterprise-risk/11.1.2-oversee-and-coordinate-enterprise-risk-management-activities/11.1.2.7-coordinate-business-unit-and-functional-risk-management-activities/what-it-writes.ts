// What activity 11.1.2.7 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_7 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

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
  work: () => Effect.fail(notBuilt(E11_1_2_7)),
};
