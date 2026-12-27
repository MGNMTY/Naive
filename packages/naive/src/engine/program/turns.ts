// The turns of one run's activities (EE-645; docs/master/B15-programs/one-question.md). An activity works until it is
// through or stands at a question. One that stands is set aside with all it knows, and the next one works. Only one works
// at a time, so a run that is played again does the same steps in the same order. What an answer is and where it comes
// from is the runner's (./run.ts).

import { Deferred, Effect, Exit, type Scope } from "effect";
import { readsOf } from "./facts.ts";
import { writesOfTask, type Activity } from "./program.ts";
import type { Sight } from "./redo.ts";

/** One activity that stands: which, the question it asks or null when it only waits for the others, what its work may still change, and what the run had seen when it stopped. */
export type Turn<Reply, E> = {
  readonly at: string; readonly may: ReadonlySet<string>;
  asks: string | null; saw: Sight;
  /** Its place among those that stand. One looked at again keeps it while its question stands as it was put. */
  place: number;
  /** The records that changed since it stopped, and whose work was done again because of it. */
  news: readonly { readonly place: string; readonly id: string }[];
  resume: Deferred.Deferred<Reply>; stops: Deferred.Deferred<void>; ended: Exit.Exit<void, E> | null;
};

export type Turns<Reply, E> = {
  /** Those that stand, the one that stopped first in front. */
  readonly standing: readonly Turn<Reply, E>[];
  /** Whether an activity works in a turn now. What asks outside of one has the run to itself. */
  readonly inTurn: () => boolean;
  /** Works at one activity until it is through or stands. */
  readonly begin: <R>(_at: string, _may: Iterable<string>, _work: Effect.Effect<void, E, R>) => Effect.Effect<void, E, R | Scope.Scope>;
  /** Called by the activity that works: it stands here until it gets its reply. */
  readonly stand: (_asks: string | null, _saw: Sight) => Effect.Effect<Reply>;
  /** Hands one its reply and lets it work until it is through or stands again. */
  readonly goOn: (_turn: Turn<Reply, E>, _reply: Reply) => Effect.Effect<void, E>;
};

export const makeTurns = <Reply, E>(): Turns<Reply, E> => {
  const standing: Turn<Reply, E>[] = [];
  let works: Turn<Reply, E> | null = null, places = 0;
  /** Waits until the one that works stops. An activity that failed, or that the engine stopped, stops the run the same way. */
  const until = Effect.fnUntraced(function* (t: Turn<Reply, E>) {
    yield* Deferred.await(t.stops);
    works = null;
    if (t.ended && Exit.isFailure(t.ended)) return yield* t.ended;
  });
  return {
    standing, inTurn: () => works !== null,
    begin: Effect.fnUntraced(function* <R>(at: string, may: Iterable<string>, work: Effect.Effect<void, E, R>) {
      const t: Turn<Reply, E> = { at, may: new Set(may), asks: null, saw: new Map(), place: 0, news: [], resume: yield* Deferred.make<Reply>(), stops: yield* Deferred.make<void>(), ended: null };
      works = t;
      yield* work.pipe(Effect.onExit((exit) => Effect.suspend(() => { t.ended = exit; return Deferred.succeed(t.stops, undefined); })), Effect.forkScoped);
      yield* until(t);
    }),
    stand: Effect.fnUntraced(function* (asks: string | null, saw: Sight) {
      const t = works!;
      if (t.place === 0 || asks === null || t.asks !== asks) t.place = ++places;
      t.asks = asks;
      t.saw = saw;
      t.news = [];
      t.resume = yield* Deferred.make<Reply>();
      standing.push(t);
      standing.sort((a, b) => a.place - b.place);
      yield* Deferred.succeed(t.stops, undefined);
      return yield* Deferred.await(t.resume);
    }),
    goOn: Effect.fnUntraced(function* (t: Turn<Reply, E>, reply: Reply) {
      standing.splice(standing.indexOf(t), 1);
      t.stops = yield* Deferred.make<void>();
      works = t;
      yield* Deferred.succeed(t.resume, reply);
      yield* until(t);
    }),
  };
};

/** An activity as the rule below reads it: its id, whether it is open or waits for its records, and which of its tasks this run does. */
export type Ahead = { readonly id: string; readonly activity: Activity; readonly tasks: readonly string[] };

/** The places the tasks of one activity write. Pure. */
export const mayWrite = ({ activity: a, tasks }: Omit<Ahead, "id">): readonly string[] => tasks.flatMap((id) => { const t = a.tasks[id]; return t ? writesOfTask(t) : []; });

/**
 * Of the activities ahead, in the program's order, those that need an answer first: one that reads what a standing one may
 * change, or what another of them writes. Done now, it would work from what the answer is about to change. A check is not
 * counted, because it is made again after the answer (`stand` without a question). Pure.
 */
export const needAnswer = (ahead: readonly Ahead[], standing: readonly { readonly may: ReadonlySet<string> }[]): ReadonlySet<string> => {
  const may = new Set(standing.flatMap((t) => [...t.may])), out = new Set<string>();
  for (const x of ahead) {
    const reads = [...x.activity.entry.reads, ...x.tasks.flatMap((id) => { const t = x.activity.tasks[id]; return t ? readsOf(t) : []; })];
    if (!reads.some((r) => may.has(r))) continue;
    out.add(x.id);
    for (const w of mayWrite(x)) may.add(w);
  }
  return out;
};
