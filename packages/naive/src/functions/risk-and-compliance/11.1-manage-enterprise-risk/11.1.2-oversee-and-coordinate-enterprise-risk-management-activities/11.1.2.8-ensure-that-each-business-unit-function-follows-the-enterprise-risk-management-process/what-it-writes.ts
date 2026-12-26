// What activity 11.1.2.8 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_8 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

export const findRisksOutsideTheProcess: WhatItWrites = {
  element: E11_1_2_8,
  does: "Records a finding for each live risk whose chance rests on no stated basis or judge, and for each risk kept as an open decision and not on the register.",
  writes: [writing(AuditFinding, "id", "status", "title", "criterion", "condition", "grade", "risk", "owner")],
  reads: [Risk, Policy, DecisionRecord, AuditFinding],
  inputs: {
    missing: "With no approved policy on risk there is no process to hold anybody to, so it writes nothing and waits on one.",
    poor: "A risk that gives its range with no basis, or no name behind it, is what this looks for. It gets a finding that says which is absent.",
    changed: "A risk completed since gets no new finding. The one already raised stays for a person to close.",
    taken_back: "A withdrawn decision or a closed risk gets no finding.",
  },
  work: () => Effect.fail(notBuilt(E11_1_2_8)),
};
