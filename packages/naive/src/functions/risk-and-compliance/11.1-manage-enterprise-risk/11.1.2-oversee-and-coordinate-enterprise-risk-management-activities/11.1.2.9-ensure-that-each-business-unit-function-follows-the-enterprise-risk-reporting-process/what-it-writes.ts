// What activity 11.1.2.9 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E11_1_2_9 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

export const findReportsThatNeverCame: WhatItWrites = {
  element: E11_1_2_9,
  does: "Records a finding for each function whose request to look at its risks is still unanswered once its quarter is over.",
  writes: [writing(AuditFinding, "id", "status", "title", "criterion", "condition", "grade")],
  reads: [Request, AuditFinding],
  inputs: {
    missing: "With no such request yet it writes nothing and waits on the one activity 11.1.2.7 raises.",
    poor: "A request with no day on it gets an observation, because which quarter it belongs to cannot be known.",
    changed: "A request answered late leaves nothing new to find. The finding already raised stays for a person to close.",
    taken_back: "A request a person withdrew or refused is owed by nobody, so it gets no finding.",
  },
  work: () => Effect.fail(notBuilt(E11_1_2_9)),
};
