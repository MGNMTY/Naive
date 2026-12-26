// What activity 11.3.3 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { E11_3_3 } from "../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../what-an-activity-writes.ts";

/** The two answers a person can give. The first is the yes. */
export const RESOURCES = ["Set it aside", "Not now"] as const;

export const askForWhatARepairNeeds: WhatItWrites = {
  element: E11_3_3,
  does: "Opens one decision on whether to set aside the money and people a repair needs. Once a person says yes, it asks for the budget line and the hours. It gives the cash in whole money, because the summary holds cents.",
  writes: [writing(DecisionRecord, "id", "question", "status", "decides", "options", "due", "note"), writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [CorrectiveAction, MoneySummary, DecisionRecord, Request],
  inputs: {
    missing: "With no money summary the question is still asked, and says that what cash there is is not known.",
    poor: "A repair none of whose steps says its hours or its day cannot be weighed, so nothing is asked and it waits on the plan.",
    changed: "A plan that changes after the question was put leaves the question as it stands. Whether it is asked again waits for the rule on running over an approved record, which nobody has settled.",
    taken_back: "A repair that is on hold, cancelled or completed is asked about no further, even after a yes. A no raises no request.",
  },
  work: () => Effect.fail(notBuilt(E11_3_3)),
};
