// What activity 11.1.2.4 writes: a finding for each risk whose treatment is late, or has no day it must be done by.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_4 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { findings, held, type Found } from "../../../what-the-rules-share.ts";
import { liveRisks } from "../what-the-findings-share.ts";

/** How the ids of its findings begin: a treatment past its day, and one with no day. */
export const LATE = "treatment-late-", UNDATED = "treatment-undated-";

export const findLateTreatments: WhatItWrites = {
  element: E11_1_2_4,
  does: "Records a finding for each risk whose treatment is past its day with nothing in place, and for each one under treatment with no day set.",
  writes: [writing(AuditFinding, "id", "status", "title", "criterion", "condition", "grade", "risk", "owner")],
  reads: [Risk, Control, CorrectiveAction, AuditFinding],
  inputs: {
    missing: "With no live risk, or only accepted ones, there is nothing to check, and it writes nothing.",
    poor: "A risk under treatment with no day it must be done by gets an observation that says so, because whether it is late cannot be known.",
    changed: "A day that was moved on starts a new count. The finding about the old day stays for a person to close.",
    taken_back: "A risk that was closed, or that the business now accepts, gets no finding.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const treated = (yield* liveRisks(facts)).filter((r) => r.treatment !== "accept");
    const inPlace = new Set([
      ...(yield* held(facts, Control)).filter((c) => c.status === "active").flatMap((c) => c.risks ?? []),
      ...(yield* held(facts, CorrectiveAction)).filter((c) => c.status === "completed").flatMap((c) => c.risk ?? []),
    ]);
    return yield* findings(facts, treated.flatMap((r): readonly Found[] => {
      const about = { criterion: `risk/${r.id}`, risk: r.id, owner: r.owner };
      if (r.treatment_due === undefined) return r.status !== "treating" ? [] : [{ ...about, id: `${UNDATED}${r.id}`, grade: "observation",
        title: `The treatment of "${r.title}" has no day set`, condition: "The risk is under treatment and has no day it must be done by, so whether it is late cannot be known." }];
      if (r.treatment_due >= facts.today || inPlace.has(r.id)) return [];
      // The day is part of the id, so a day that was moved on starts a new count.
      return [{ ...about, id: `${LATE}${r.id}-${r.treatment_due}`, grade: "minor-nonconformity",
        title: `The treatment of "${r.title}" is late`, condition: `The treatment had to be in place by ${r.treatment_due}, and no active control or completed repair is there for this risk.` }];
    }));
  }),
};
