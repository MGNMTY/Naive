// 6.5.3.3 "Solicit customer feedback on cross-channel experience".
// Whether the business answers customers on more than one channel is read from the support policy and the cases.

import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { casesOf, policyOf } from "../../../support-records.ts";

/**
 * Whether the venture answers customers on more than one channel: the policy names more than one, or cases have
 * come in on more than one. It says no only when both sources are read and neither shows a second channel.
 */
export const moreThanOneChannel = {
  element: "6.5.3.3",
  from: "customer-service/6-5-3-measure-customer-satisfaction-with-products-and",
  step: "ask-cross-channel",
  kind: "test",
  run: Effect.fn("moreThanOneChannel")(function* (ctx: StepContext) {
    const policy = yield* policyOf(ctx.dir);
    const named = new Set((policy?.channels ?? []).map((c) => c.channel));
    const used = new Set((yield* casesOf(ctx.dir)).map((c) => c.channel).filter((c) => c !== undefined));
    const all = new Set([...named, ...used]);
    if (all.size > 1) return { holds: true, why: `Customers are answered on ${[...all].toSorted().join(", ")}.` };
    if (all.size === 1) return { holds: false, why: `Every channel named or used is ${[...all][0]}, so no case crossed channels.` };
    return { holds: true, why: "No support policy and no case name a channel, so whether cases cross channels is unknown." };
  }),
} satisfies CodeStep;
