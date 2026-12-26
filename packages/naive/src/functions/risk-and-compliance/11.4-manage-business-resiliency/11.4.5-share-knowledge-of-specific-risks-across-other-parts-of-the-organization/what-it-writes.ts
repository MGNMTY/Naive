// What activity 11.4.5 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { E11_4_5 } from "../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../what-an-activity-writes.ts";

export const shareTheLesson: WhatItWrites = {
  element: E11_4_5,
  does: "Asks for every function a risk touches to be told what a finished repair taught, and for a dated record of who took it in.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [CorrectiveAction, Risk, Request],
  inputs: {
    missing: "A repair that names a risk the register does not hold waits on that risk, because who must be told is read from it.",
    poor: "A finished repair with no root cause has no lesson to pass on yet, so it waits on the cause.",
    changed: "A risk that touches another function later is not told by this request. The next repair of that risk tells it.",
    taken_back: "A repair that was cancelled teaches nothing here. A risk closed since is still told, because the lesson stands.",
  },
  work: () => Effect.fail(notBuilt(E11_4_5)),
};
