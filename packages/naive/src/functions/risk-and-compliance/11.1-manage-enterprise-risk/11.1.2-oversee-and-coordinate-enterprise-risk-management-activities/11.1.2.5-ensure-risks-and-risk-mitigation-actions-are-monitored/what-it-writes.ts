// What activity 11.1.2.5 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_5 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

export const findMissedReviews: WhatItWrites = {
  element: E11_1_2_5,
  does: "Records a finding for each live risk whose review day has passed with no new one set, because a review sets the next day.",
  writes: [writing(AuditFinding, "id", "status", "title", "criterion", "condition", "grade", "risk", "owner")],
  reads: [Risk, AuditFinding],
  inputs: {
    missing: "With no live risk there is nothing to look at again, and it writes nothing.",
    poor: "A review day that is today is not late yet, so it gets no finding until the next day.",
    changed: "A review that set a later day leaves nothing to find. The finding about the missed day stays for a person to close.",
    taken_back: "A closed risk is not looked at again, so it gets no finding.",
  },
  work: () => Effect.fail(notBuilt(E11_1_2_5)),
};
