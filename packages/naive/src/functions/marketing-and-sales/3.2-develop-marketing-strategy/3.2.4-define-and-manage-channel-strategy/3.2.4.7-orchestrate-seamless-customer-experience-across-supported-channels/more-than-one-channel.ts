import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { opportunities } from "../../../what-the-rules-read.ts";

/** The venture reaches buyers through more than one channel, counted from the opportunities. */
export const moreThanOneChannel = Effect.fn("moreThanOneChannel")(function* (ctx: StepContext) {
  const named = (yield* opportunities(ctx.dir)).map((o) => (o.channel ?? "").trim()).filter((c) => c.length > 0);
  const channels = [...new Set(named)].toSorted();
  if (channels.length < 2) return { holds: false, why: channels.length ? `every opportunity that names a channel names the same one, ${channels[0]}` : "no opportunity names the channel it came through" };
  return { holds: true, why: `buyers arrive through ${channels.length} channels: ${channels.join(", ")}` };
});

/** The rule element 3.2.4.7 runs. */
export const orchestrateSeamlessCustomerExperienceAcrossSupportedChannelsRule: CodeStep = { element: "3.2.4.7", from: "marketing-and-sales/3-2-4-define-and-manage-channel-strategy", step: "orchestrate-seamless-customer-experience-across-supported-channels", kind: "test", run: moreThanOneChannel };
