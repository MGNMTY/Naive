import { Effect } from "effect";
import { openBox } from "../../engine/due.ts";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { readTimeBoxes } from "../../engine/time-box-exit.ts";
import { now } from "../../platform/clock.ts";
import { opportunities } from "./what-the-rules-read.ts";

/** The leads and the replies since the open campaign opened, by channel, set beside the campaign's goal. */
export const countResponses = Effect.fn("countResponses")(function* (ctx: StepContext) {
  const at = now().toISOString();
  const all = yield* readTimeBoxes(ctx.dir);
  const covering = openBox(all, ctx.workflow, at, "campaign");
  // openBox answers with the part of a time box it reads, so the record itself is looked up again for its goal.
  const box = covering ? all.find((b) => b.id === covering.id) : undefined;
  if (!box) return { ok: false, why: `no campaign time box covering ${ctx.workflow} is open on ${at.slice(0, 10)}, so there is no campaign to count leads since` };
  const since = box.starts;
  const leads = (yield* opportunities(ctx.dir)).filter((o) => o.created >= since);
  const replied = leads.filter((o) => o.first_response);
  const byChannel = new Map<string, { leads: number; replied: number }>();
  for (const o of leads) {
    const key = o.channel ?? "no channel recorded";
    const seen = byChannel.get(key) ?? { leads: 0, replied: 0 };
    byChannel.set(key, { leads: seen.leads + 1, replied: seen.replied + (o.first_response ? 1 : 0) });
  }
  // Sorted by code point rather than by locale, so the sentence reads the same whatever locale the run has.
  const channels = [...byChannel.keys()].toSorted().map((k) => {
    const v = byChannel.get(k) ?? { leads: 0, replied: 0 };
    return `${k} ${v.leads} lead${v.leads === 1 ? "" : "s"}, ${v.replied} answered`;
  });
  const goal = box.goal ? `the campaign's goal is "${box.goal}"` : "the campaign records no goal to set them against";
  return {
    ok: true,
    why: `since the campaign ${box.id} opened on ${since.slice(0, 10)}: ${leads.length} lead${leads.length === 1 ? "" : "s"}, ${replied.length} answered${channels.length ? `, by channel ${channels.join("; ")}` : ""}. Beside them, ${goal}`,
  };
});

/** The rule the campaign daily review runs. */
export const countResponsesRule: CodeStep = { element: null, from: "marketing-and-sales/campaign-daily-review", step: "count-responses", kind: "body", run: countResponses };
