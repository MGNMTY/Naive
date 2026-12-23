// 6.5.1.2 "Analyze customer service data and identify improvement opportunities".
// The week's counts are arithmetic over the cases, the customer records and the policy's own first response targets. The
// week is the time since this process last finished a run, and the seven days before now when it has not finished one.

import { Effect } from "effect";
import { now } from "../../../../../platform/clock.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { lastFinished, recordsUnder } from "../../../../../engine/workflow-facts.ts";
import { casesOf, counted, hoursBetween, policyOf, tally, targetFor } from "../../../support-records.ts";

/** The week's cases per customer by reason, how many were answered inside the policy's target, and the repeat contacts inside seven days. */
export const measureContacts = {
  element: "6.5.1.2",
  from: "customer-service/weekly-contact-review",
  step: "measure",
  kind: "body",
  run: Effect.fn("measureContacts")(function* (ctx: StepContext) {
    const since = yield* lastFinished(ctx);
    const from = since ?? new Date(now().getTime() - 7 * 24 * 3_600_000).toISOString();
    const week = since ? `since the last finished run on ${since.slice(0, 10)}` : `over the seven days from ${from.slice(0, 10)}, because this workflow has not finished a run before`;
    const all = yield* casesOf(ctx.dir);
    const cases = all.filter((c) => c.opened > from);
    if (!cases.length) return { ok: true, why: `no case was opened ${week}, so there is nothing to count` };
    const customers = (yield* recordsUnder(ctx.dir, "customers")).length;
    const policy = yield* policyOf(ctx.dir);
    const answered = cases.filter((c) => c.first_response);
    const targeted = answered.filter((c) => typeof targetFor(policy, c.channel)?.first_response_hours === "number");
    const inside = targeted.filter((c) => (hoursBetween(c.opened, c.first_response) ?? Number.POSITIVE_INFINITY) <= (targetFor(policy, c.channel)?.first_response_hours ?? 0)).length;
    const opened = new Map(all.map((c) => [c.id, c.opened]));
    const repeats = cases.filter((c) => {
      const apart = c.repeat_of ? hoursBetween(opened.get(c.repeat_of), c.opened) : null;
      return apart !== null && apart <= 7 * 24;
    });
    return {
      ok: true,
      why: `${cases.length} cases ${week}, by reason ${counted(tally(cases, (c) => c.reason ?? "no reason recorded"))}; `
        + (customers ? `${(cases.length / customers).toFixed(2)} per customer over ${customers} customer records, since the customer record holds no active flag` : "the business holds no customer record, so no rate per customer is counted")
        + `; ${inside} of the ${targeted.length} answered cases on a channel the policy sets a target for were answered inside it`
        + `${answered.length - targeted.length ? `, ${answered.length - targeted.length} answered on a channel it sets none for` : ""}`
        + `${cases.length - answered.length ? `, ${cases.length - answered.length} with no first reply` : ""}; `
        + (repeats.length ? `${repeats.length} repeat contacts inside seven days: ${repeats.map((c) => `${c.id} after ${c.repeat_of}`).join(", ")}` : "no case repeats an earlier one inside seven days"),
    };
  }),
} satisfies CodeStep;
