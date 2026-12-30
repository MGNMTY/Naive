// What activity 11.1.2.8 writes: a finding for each risk whose chance has no stated basis or judge, or that is kept as an open decision.

import { Effect } from "effect";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_2_8 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { findings, held, nothing } from "../../../what-the-rules-share.ts";
import { liveRisks } from "../what-the-findings-share.ts";

/** How the ids of its findings begin: a chance with no basis or judge, and a risk kept as an open decision. */
export const UNFOUNDED = "risk-unfounded-", OFF_REGISTER = "risk-off-register-";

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
  work: Effect.fnUntraced(function* (facts) {
    const policy = (yield* held(facts, Policy)).find((p) => p.topic === "risk" && p.status === "approved");
    if (!policy) return yield* nothing("no approved policy on risk says what the process is", [{ type: Policy.id, why: "An approved policy on risk has to say what the process is before anybody is held to it." }]);
    const about = { criterion: `policy/${policy.id}`, grade: "minor-nonconformity" as const };
    const unfounded = (yield* liveRisks(facts)).flatMap((r) => {
      const absent = [...(r.likelihood.basis ? [] : ["what the range rests on"]), ...(r.likelihood.by ? [] : ["who judged it"])];
      return absent.length ? [{ ...about, id: `${UNFOUNDED}${r.id}`, risk: r.id, owner: r.owner,
        title: `The chance of "${r.title}" is not accounted for`, condition: `The risk gives a range for its chance and does not say ${absent.join(" or ")}.` }] : [];
    });
    const undecided = (yield* held(facts, DecisionRecord)).filter((d) => d.status === "open" && d.decides?.record === Risk.id);
    return yield* findings(facts, [...unfounded, ...undecided.map((d) => ({ ...about, id: `${OFF_REGISTER}${d.id}`,
      title: "A risk is kept as a decision and not on the register", condition: `The open decision ${d.id} holds a risk that is not on the register. It asks: ${d.question}` }))]);
  }),
};
