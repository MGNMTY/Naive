import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { recordsUnder } from "../../engine/workflow-facts.ts";
import { now } from "../../platform/clock.ts";
import type { Competitor } from "../../records/types/records.d.ts";

/** Every competitor on public sources cites at least one source, and no source was read after today. */
export const checkSources = Effect.fn("checkSources")(function* (ctx: StepContext) {
  const today = now().toISOString().slice(0, 10);
  const all = yield* recordsUnder<Competitor>(ctx.dir, "competitors");
  const bad: string[] = [];
  for (const { record: c } of all) {
    if ((c.kind ?? "competitor") === "competitor" && c.basis === "public-source" && !(c.sources ?? []).length) bad.push(`${c.id} rests on public sources and cites none`);
    for (const s of c.sources ?? []) if (s.read > today) bad.push(`${c.id} cites ${s.url} as read on ${s.read}, after today`);
  }
  if (bad.length) return { ok: false, why: `competitor sources fail the rule: ${bad.join("; ")}` };
  return { ok: true, why: `all ${all.length} competitor records hold the rule: a competitor on public sources cites a source, and no source is dated after today` };
});

/** The rule the competitor review runs. */
export const checkSourcesRule: CodeStep = { element: null, from: "strategy/competitor-review", step: "check-sources", kind: "body", run: checkSources };
