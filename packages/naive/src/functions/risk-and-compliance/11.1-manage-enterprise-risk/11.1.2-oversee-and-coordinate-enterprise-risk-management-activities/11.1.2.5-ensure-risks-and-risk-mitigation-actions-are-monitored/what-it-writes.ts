// What activity 11.1.2.5 writes: a finding for each live risk whose review day has passed.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_5 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { findings } from "../../../what-the-rules-share.ts";
import { liveRisks } from "../what-the-findings-share.ts";

/** How the ids of its findings begin. The review day follows the risk, so the next missed day is a finding of its own. */
export const MISSED = "review-missed-";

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
  work: Effect.fnUntraced(function* (facts) {
    const missed = (yield* liveRisks(facts)).filter((r) => r.review_date < facts.today);
    return yield* findings(facts, missed.map((r) => ({
      id: `${MISSED}${r.id}-${r.review_date}`, criterion: `risk/${r.id}`, risk: r.id, owner: r.owner, grade: "minor-nonconformity" as const,
      title: `The review of "${r.title}" was missed`, condition: `The risk had to be looked at again by ${r.review_date}, and no later day has been set since.`,
    })));
  }),
};
