import { Effect } from "effect";
import { VentureFs, readJson } from "../../../../core/effect/fs.ts";
import { ventureFile } from "../../../../core/venture-paths.ts";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { lastFinished, recordsUnder } from "../../../../engine/workflow-facts.ts";
import type { ValidationInterview } from "../../../../records/types/records.d.ts";

/** Something has been heard from the market since the last finished run: an interview, or a competitor signal. */
export const heardSinceLastRun = Effect.fn("heardSinceLastRun")(function* (ctx: StepContext) {
  const since = (yield* lastFinished(ctx))?.slice(0, 10) ?? null;
  const interviews = (yield* recordsUnder<ValidationInterview>(ctx.dir, "validation/interviews"))
    .map(({ record }) => record)
    .filter((i) => since === null || (typeof i.at === "string" && i.at.slice(0, 10) > since));
  if (interviews.length) return { holds: true, why: `${interviews.length} interview${interviews.length === 1 ? "" : "s"} ${since ? `since the last finished run on ${since}` : "so far"}: ${interviews.map((i) => i.id).join(", ")}` };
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
  if (seen.length) return { holds: true, why: `competitor signals ${since ? `since the last finished run on ${since}` : "so far"}: ${seen.join(", ")}` };
  return { holds: false, why: since ? `no interview and no competitor signal has arrived since the last finished run on ${since}` : "the venture holds no interview and no competitor signal" };
});

/** The rule element 1.1.1 runs. */
export const identifySocialAndCulturalChangesCheckCitationsRule: CodeStep = { element: "1.1.1", from: "strategy/1-1-1-assess-the-external-environment", step: "identify-social-and-cultural-changes-check-citations", kind: "test", run: heardSinceLastRun };
