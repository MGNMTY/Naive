import { Effect } from "effect";
import { VentureFs, readJson } from "../../../../../core/effect/fs.ts";
import { ventureFile } from "../../../../../core/venture-paths.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { lastFinished } from "../../../../../engine/workflow-facts.ts";

/** A signal about a competitor was seen since the last finished review (or there is no finished review yet). */
export const newSignals = Effect.fn("newSignals")(function* (ctx: StepContext) {
  const since = (yield* lastFinished(ctx))?.slice(0, 10) ?? null;
  const fs = yield* VentureFs;
  const root = ventureFile(ctx.dir, "competitors");
  const seen: string[] = [];
  if (yield* fs.exists(root)) {
    for (const name of (yield* fs.list(root)).toSorted()) {
      const file = `${root}/${name}/signals.json`;
      if (!(yield* fs.exists(file))) continue;
      const s = yield* readJson(file).pipe(Effect.orElseSucceed((): unknown => null));
      const last = s !== null && typeof s === "object" && "last_seen" in s && typeof s.last_seen === "string" ? s.last_seen : null;
      if (last && (since === null || last > since)) seen.push(`${name} (last seen ${last})`);
    }
  }
  if (!seen.length) return { holds: false, why: since ? `no competitor signal was seen since the last finished review on ${since}, so there is nothing new to predict from` : "no competitor has a signal, so there is nothing to predict from" };
  return { holds: true, why: `signals seen ${since ? `since ${since}` : "with no finished review before"}: ${seen.join(", ")}` };
});

/** The rule element 1.1.1.2 runs. */
export const predictNextMoveRule: CodeStep = { element: "1.1.1.2", from: "strategy/competitor-review", step: "predict-next-move", kind: "test", run: newSignals };
