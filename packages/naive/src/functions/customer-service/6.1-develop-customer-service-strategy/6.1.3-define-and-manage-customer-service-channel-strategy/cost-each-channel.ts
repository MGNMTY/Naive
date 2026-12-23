// 6.1.3 "Define and manage customer service channel strategy".
// Counting the cases each channel brought, how many were answered inside the policy's own first response target, and
// which contact reasons arrived through one channel alone is arithmetic over the cases and the policy. The period is
// the time since this process last finished a run. Which channels stay open is a person's to decide.

import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { lastFinished } from "../../../../engine/workflow-facts.ts";
import { casesOf, counted, hoursBetween, policyOf, tally, targetFor } from "../../support-records.ts";

/** What each channel brought in the period, how much of it was answered inside the policy's target, and the reasons that came through one channel alone. */
export const costEachChannel = {
  element: "6.1.3",
  from: "customer-service/6-1-3-define-and-manage-customer-service-channel",
  step: "cost-each-channel",
  kind: "body",
  run: Effect.fn("costEachChannel")(function* (ctx: StepContext) {
    const since = yield* lastFinished(ctx);
    const period = since ? `since the last finished run on ${since.slice(0, 10)}` : "over every case the business holds, because this workflow has not finished a run before";
    const cases = (yield* casesOf(ctx.dir)).filter((c) => !since || c.opened > since);
    if (!cases.length) return { ok: true, why: `no case was opened ${period}, so there is nothing to count` };
    const policy = yield* policyOf(ctx.dir);
    const lines = [...new Set(cases.map((c) => c.channel))].toSorted().map((channel) => {
      const own = cases.filter((c) => c.channel === channel);
      const answered = own.filter((c) => c.first_response);
      const target = targetFor(policy, channel)?.first_response_hours ?? null;
      const inside = target === null
        ? "and the policy sets it no first response target, so no share is counted"
        : `${answered.filter((c) => (hoursBetween(c.opened, c.first_response) ?? Number.POSITIVE_INFINITY) <= target).length} of the ${answered.length} it answered inside its ${target}-hour first response target`;
      const silent = own.length - answered.length;
      return `${channel} brought ${own.length}, ${inside}${silent ? `, ${silent} with no first reply` : ""}`;
    });
    const where = new Map<string, Set<string>>();
    for (const c of cases) where.set(c.reason ?? "no reason recorded", (where.get(c.reason ?? "no reason recorded") ?? new Set()).add(c.channel));
    const alone = [...where].filter(([, channels]) => channels.size === 1).map(([reason, channels]) => `${reason} only through ${[...channels][0]}`).toSorted();
    return {
      ok: true,
      why: `${cases.length} cases ${period}, by reason ${counted(tally(cases, (c) => c.reason ?? "no reason recorded"))}; ${lines.join("; ")}; `
        + (alone.length ? `reasons that arrived through one channel alone: ${alone.join(", ")}` : "no reason arrived through one channel alone")
        + " (Naive ships no share for \"almost only\", so the rule is one channel alone)",
    };
  }),
} satisfies CodeStep;
