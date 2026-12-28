// What activity 11.1.1.4 writes: one request for each approved policy on risk, to tell everybody it binds and keep a dated record of who took it in.

import { Effect } from "effect";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { E11_1_1_4 } from "../../../handles.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { held, nothing, requests } from "../../../what-the-rules-share.ts";

/** Whether a policy is on risk and a person has approved it. One in draft, in review, replaced or retired is not told to anybody. */
export const isApprovedRiskPolicy = (p: { readonly topic?: unknown; readonly status?: unknown }): boolean => p.topic === "risk" && p.status === "approved";

export const tellTheRiskPolicy: WhatItWrites = {
  element: E11_1_1_4,
  does: "Asks for everybody the approved risk policy binds to be told what it asks of them, and for a dated record of who took it in.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [Policy, Request],
  inputs: {
    missing: "With no approved policy on risk it writes nothing and waits on one.",
    poor: "A policy still in draft or in review is not told to anybody, so it counts as missing.",
    changed: "A policy that replaces an approved one is asked for again under its own id. The earlier request stays as it is.",
    taken_back: "A retired policy with none in its place raises nothing. A request already open stays for a person to withdraw.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const policies = (yield* held(facts, Policy)).filter(isApprovedRiskPolicy);
    if (!policies.length) return yield* nothing("no policy on risk is approved", [{ type: Policy.id, why: "nobody can be told a policy on risk before a person approves one" }]);
    return yield* requests(facts, E11_1_1_4, policies.map((p) => ({
      wants: TrainingRecord, on: { type: Policy, id: p.id }, due: p.effective_from, basis: [`${Policy.id}/${p.id}`],
      about: `Tell everybody whom ${p.title} binds what it asks of them, and keep a dated record of who took it in. It holds from ${p.effective_from}. Whom it binds: ${p.scope}`,
    })));
  }),
};
