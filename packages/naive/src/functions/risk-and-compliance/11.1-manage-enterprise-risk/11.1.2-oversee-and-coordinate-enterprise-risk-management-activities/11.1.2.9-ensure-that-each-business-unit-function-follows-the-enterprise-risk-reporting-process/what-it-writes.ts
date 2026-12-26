// What activity 11.1.2.9 writes: a finding for each function that never answered the request to look at its risks.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E11_1_2_7, E11_1_2_9 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { findings, firstDayOfQuarter, held, nothing, type Found } from "../../../what-the-rules-share.ts";

/** How the ids of its findings begin: a request nobody answered in its quarter, and one with no day. */
export const UNANSWERED = "request-unanswered-", UNDATED = "request-undated-";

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
  work: Effect.fnUntraced(function* (facts) {
    const asked = (yield* held(facts, Request)).filter((r) => r.from === E11_1_2_7), quarter = yield* firstDayOfQuarter(facts.today);
    if (!asked.length) return yield* nothing("no function has been asked to look at its risks", [{ type: Request.id, why: `Activity ${E11_1_2_7} has to ask a function to look at its risks before an answer can be late.` }]);
    return yield* findings(facts, asked.filter((r) => r.status === "requested").flatMap((r): readonly Found[] => {
      const criterion = `request/${r.id}`;
      if (r.raised === undefined) return [{ id: `${UNDATED}${r.id}`, criterion, grade: "observation",
        title: "A request to look at risks has no day on it", condition: `The request has no day on it, so whether its answer is late cannot be known. It asks: ${r.about}` }];
      return r.raised >= quarter ? [] : [{ id: `${UNANSWERED}${r.id}`, criterion, grade: "minor-nonconformity",
        title: "A function did not answer the request to look at its risks", condition: `The request was raised on ${r.raised}, its quarter is over and nobody has answered it. It asks: ${r.about}` }];
    }));
  }),
};
