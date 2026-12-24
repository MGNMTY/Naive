// A page, a file or a table kept beside the model for whoever reads it there: the one stored copy of what the timeline
// says. It is written from the timeline and never read back as what is so. Whatever is lost, edited or left over in it
// is put right the next time it is written, and a store that fails holds up no act.

import { isDeepStrictEqual } from "node:util";
import { Context, Effect, Schedule, Stream } from "effect";
import { look, watch, type Reader, type View } from "../client/index.ts";
import { StoreFailed } from "../ports/timeline.ts";

export interface Projection {
  /** Its own part of the store. */
  readonly name: string;
  /** Who will read it. It holds what `look` gives them and nothing else, so what they may not see is not in the store either. */
  readonly reader: Reader | null;
  /** Its files, each by its path. Only from the view, so the same model always gives the same files. */
  readonly show: (view: View) => Readonly<Record<string, string>>;
}

/** Where projections are kept: the host fills it with a folder, a bucket or a table. */
export const Projector = Context.Service<"kernel/Projector", {
  /** Every file kept under a projection's name, as it is now. */
  readonly kept: (name: string) => Effect.Effect<ReadonlyMap<string, string>, StoreFailed>;
  /** Puts a whole file at a path, or takes the file away for null. */
  readonly put: (name: string, path: string, text: string | null) => Effect.Effect<void, StoreFailed>;
}>("kernel/Projector");

/** How often the same files are written before the store is said not to keep them. More than once, because another writer may put an older one back. */
const TIMES = 3;

/**
 * Makes the store what the model says now, and gives the paths it had to change. It looks again after each write until
 * nothing is left to change, so of two writers the slower one, which read an older model, puts right what it wrote.
 * A store that does not keep what it is given, such as a folder in which `A` and `a` are one file, fails and is not asked forever.
 */
export const project = Effect.fn("kernel/project")(function* (p: Projection) {
  const projector = yield* Projector, changed = new Set<string>();
  let had: ReadonlyMap<string, string> | null = null, times = 0;
  for (;;) {
    const want = new Map(Object.entries(p.show(yield* look(p.reader)))), kept = yield* projector.kept(p.name);
    const wrong = [...new Set([...want.keys(), ...kept.keys()])].filter((path) => want.get(path) !== kept.get(path));
    if (!wrong.length) return [...changed].sort();
    times = isDeepStrictEqual(want, had) ? times + 1 : 1; had = want;
    if (times > TIMES) return yield* new StoreFailed({ op: "project", cause: `${p.name} does not keep ${wrong.join(", ")}` });
    for (const path of wrong) { yield* projector.put(p.name, path, want.get(path) ?? null); changed.add(path); }
  }
});

/** Starts quickly after one failure and asks a store that stays down once a minute. */
const AGAIN = Schedule.min([Schedule.exponential("100 millis"), Schedule.spaced("1 minute")]);

/** Keeps every projection in step with the model for as long as it runs. A host forks it beside the model. */
export const keepProjected = (projections: readonly Projection[]) => Effect.forEach(projections, (p) =>
  Stream.runForEach(watch(p.reader, p.show), () => project(p)).pipe(
    Effect.tapError((e) => Effect.logWarning(`the projection ${p.name} is behind and is tried again`, e)),
    Effect.retry(AGAIN),
  ), { concurrency: "unbounded", discard: true });
