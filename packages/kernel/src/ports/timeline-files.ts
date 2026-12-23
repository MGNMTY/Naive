// The timeline in a folder: the adapter for a laptop and for tests over real files. Each line is one file named by its
// sequence, written under another name and then linked to its own. A link never replaces a file, so of two writers at
// one sequence, in one process or two, exactly one lands. There is no lock to leave behind and no counter to repair.

import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { Clock, Effect, Layer, Schema } from "effect";
import { Files } from "./fs.ts";
import { brokenAt, ChainBroken, Line, planAppend, snapshotOf, StoreFailed, Timeline } from "./timeline.ts";

/** Fixed width, so the folder lists in order. */
export const lineFile = (seq: number): string => `${String(seq).padStart(12, "0")}.json`;
const decode = Schema.decodeUnknownEffect(Schema.fromJsonString(Line), { onExcessProperty: "error" });

export const filesTimeline = (dir: string) => Layer.effect(Timeline, Effect.gen(function* () {
  const fs = yield* Files;
  const path = (seq: number) => join(dir, lineFile(seq));
  const failed = (op: string) => (cause: unknown) => new StoreFailed({ op, cause });
  /** The lines after `known`, chained to it. A line lands only after the one before it, so the folder is listed
   *  first: any file listed past the first absent sequence means a line was removed. */
  const after = Effect.fnUntraced(function* (known: readonly Line[]) {
    const listed = known.length > 0 ? [] : (yield* fs.list(dir).pipe(Effect.mapError(failed("list")))).filter((n) => /^\d{12}\.json$/.test(n));
    const found: Line[] = [];
    for (let seq = known.length + 1; ; seq++) {
      const text = yield* fs.readText(path(seq)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed("read")));
      if (text === null) {
        if ((listed.at(-1) ?? "") >= lineFile(seq)) return yield* new ChainBroken({ seq });
        break;
      }
      const line = yield* decode(text).pipe(Effect.mapError(() => new ChainBroken({ seq })));
      if (line.seq !== seq) return yield* new ChainBroken({ seq });
      found.push(line);
    }
    const broken = brokenAt(found, known.at(-1)?.hash ?? null);
    return broken === null ? found : yield* new ChainBroken({ seq: broken });
  });
  // What this process has read and checked. An append reads only what landed since; `read` checks every file again.
  let known: readonly Line[] = [];
  const current = Effect.fnUntraced(function* () {
    const base = known, lines = [...base, ...(yield* after(base))];
    if (lines.length > known.length) known = lines;
    return lines;
  });
  const append: (typeof Timeline.Service)["append"] = Effect.fnUntraced(function* (judged, expected) {
    const clock = new Date(yield* Clock.currentTimeMillis).toISOString();
    const plan = planAppend(snapshotOf(yield* current()), judged, expected, clock);
    if (plan._tag === "Already") return plan.line;
    if (plan._tag !== "Write") return yield* Effect.fail(plan);
    const target = path(plan.line.seq), draft = join(dir, `.${randomUUID()}`);
    const landed = yield* fs.writeText(draft, `${JSON.stringify(plan.line)}\n`).pipe(
      Effect.andThen(fs.link(draft, target)),
      Effect.as(true),
      Effect.catch((e) => fs.exists(target).pipe(Effect.flatMap((taken) => (taken ? Effect.succeed(false) : Effect.fail(failed("append")(e)))))),
      Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)),
    );
    // Another writer took the sequence first, so the rules answer again over what it wrote.
    return landed ? plan.line : yield* append(judged, expected);
  });
  return {
    append,
    head: current().pipe(Effect.map((lines) => snapshotOf(lines).head)),
    read: (seq) => after([]).pipe(Effect.map((lines) => lines.slice(seq))),
  };
}));
