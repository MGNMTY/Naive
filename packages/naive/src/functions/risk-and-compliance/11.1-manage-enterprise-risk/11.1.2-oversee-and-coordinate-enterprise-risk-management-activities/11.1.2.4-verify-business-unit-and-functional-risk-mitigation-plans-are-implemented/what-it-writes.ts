// What activity 11.1.2.4 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_4 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

export const findLateTreatments: WhatItWrites = {
  element: E11_1_2_4,
  does: "Records a finding for each risk whose treatment is past its day with nothing in place, and for each one under treatment with no day set.",
  writes: [writing(AuditFinding, "id", "status", "title", "criterion", "condition", "grade", "risk", "owner")],
  reads: [Risk, Control, CorrectiveAction, AuditFinding],
  inputs: {
    missing: "With no risk under treatment there is nothing to check, and it writes nothing.",
    poor: "A risk under treatment with no day it must be done by gets an observation that says so, because whether it is late cannot be known.",
    changed: "A day that was moved on starts a new count. The finding about the old day stays for a person to close.",
    taken_back: "A risk that was closed, or that the business now accepts, gets no finding.",
  },
  work: () => Effect.fail(notBuilt(E11_1_2_4)),
};
