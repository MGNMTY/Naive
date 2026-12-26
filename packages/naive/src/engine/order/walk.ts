// Runs a chart (chart.ts) as one Effect workflow, from its start to one of its ends.
//
// The chart says only what follows what. What a step does is a function the program gives it, and what it returns is a few
// single words, which the choices in the chart are made by. Each step is an activity and each wait a durable one, so a run
// whose program dies goes on from where it was, on an engine that keeps its journal.
import { Duration, Effect, Schema } from "effect";
import { Activity, DurableClock, DurableDeferred } from "effect/workflow";
import type { WorkflowEngine, WorkflowInstance } from "effect/workflow/WorkflowEngine";
import { type Chart, type Edge, joinOf, type Place, versionOf } from "./chart.ts";

/** What a run knows, in single words, for the choices. What a step makes stays in the records. */
export const Facts = Schema.Record(Schema.String, Schema.String);
export type Facts = typeof Facts.Type;
/** A step ended in a way the chart may draw, as an error on the edge of its task. `why` is one of the program's own words. */
export class TurnedDown extends Schema.TaggedError<TurnedDown>()("TurnedDown", { why: Schema.String }) {}
/** What each service task does, by its id in the chart. `visit` counts how often this run has come to it. */
export type Steps<R = never> = Readonly<Record<string, (_facts: Facts, _visit: number) => Effect.Effect<Facts, TurnedDown, R>>>;
/** Which inputs a task still lacks, by its id. A chart never begins an activity before its inputs are there (EE-550). */
export type Lacks<R = never> = Readonly<Record<string, (_facts: Facts) => Effect.Effect<readonly string[], never, R>>>;
/** Where a run ended, and what it knows then. */
export interface Ended { readonly end: string; readonly facts: Facts }

/** What a message or a person's answer is given through. A place the run comes to again waits anew. */
export const heard = (id: string, visit = 1) => DurableDeferred.make(`${id}/${visit}`, { success: Facts });
/** What wakes a run that waits for an input, to look again. `look` counts the looks at that visit. */
export const lookAgain = (id: string, visit = 1, look = 1) => DurableDeferred.make(`${id}/${visit}/look/${look}`, { success: Schema.Void });

/** Which of several things came first, by its id in the chart, and what it said. */
const Came = Schema.Struct({ from: Schema.String, facts: Facts });
type Came = typeof Came.Type;
type Run = WorkflowEngine | WorkflowInstance;

/** Waits for a message, or for a time to pass. */
const wait = (id: string, on: Edge["on"], ms: number, visit: number): Effect.Effect<Came, never, Run> => on === "time"
  ? Effect.as(DurableClock.sleep({ name: `${id}/${visit}`, duration: Duration.millis(ms) }), { from: id, facts: {} })
  : Effect.map(DurableDeferred.await(heard(id, visit)), (facts) => ({ from: id, facts }));

/**
 * Runs a chart. `passed` is told each place the run comes to, with its visit. It is told again when a run starts over from
 * its journal, so whoever listens counts a place and its visit once.
 */
export const inOrder = <R = never>(chart: Chart, steps: Steps<R>, lacks: Lacks<R> = {}, passed: (_id: string, _visit: number) => void = () => {}): Effect.Effect<Ended, TurnedDown, R | Run> => {
  const version = versionOf(chart), visits = new Map<string, number>();
  const at = (id: string): Place => chart.places.get(id)!;
  const visit = (id: string): number => {
    const n = (visits.get(id) ?? 0) + 1;
    visits.set(id, n);
    passed(id, n);
    return n;
  };
  /** The first of several to come. The journal keeps which it was, so a run that starts over takes the same way. */
  const firstOf = (name: string, effects: readonly Effect.Effect<Came, TurnedDown, R | Run>[]): Effect.Effect<Came, TurnedDown, R | Run> =>
    DurableDeferred.raceAll({ name, success: Came, error: TurnedDown, effects: effects as [Effect.Effect<Came, TurnedDown, R | Run>] });

  /** Waits until a task lacks nothing. What it lacks is looked up anew each time somebody says to look. */
  const inputsOf: (id: string, nth: number, facts: Facts, look?: number) => Effect.Effect<void, never, R | Run> = Effect.fnUntraced(function* (id, nth, facts, look = 1) {
    const asks = lacks[id];
    if (!asks) return;
    const still = yield* Activity.make({ name: `${id}/${nth}/lacks/${look}`, success: Schema.Array(Schema.String), execute: asks(facts) });
    if (still.length === 0) return;
    yield* DurableDeferred.await(lookAgain(id, nth, look));
    yield* inputsOf(id, nth, facts, look + 1);
  });

  /** Does one task, and gives back what ended it: the task itself, or something on its edge. */
  const task = Effect.fnUntraced(function* (p: Place, nth: number, facts: Facts) {
    const doing: Effect.Effect<Came, TurnedDown, R | Run> = p.kind === "user" ? wait(p.id, "message", 0, nth) : Activity.make({
      name: `${p.id}/${nth}`, success: Facts, error: TurnedDown,
      execute: Effect.withSpan(steps[p.id]!(facts, nth), `order.${p.id}`, { attributes: { "order.chart": chart.id, "order.version": version, "order.visit": nth } }),
    }).pipe(Effect.map((given) => ({ from: p.id, facts: given })));
    const work = Effect.andThen(inputsOf(p.id, nth, facts), doing), error = p.edges.find((e) => e.on === "error"), others = p.edges.filter((e) => e.on !== "error");
    const caught = error ? Effect.catchTag(work, "TurnedDown", (e) => Effect.succeed({ from: error.id, facts: { why: e.why } })) : work;
    return yield* others.length === 0 ? caught : firstOf(`${p.id}/${nth}/first`, [caught, ...others.map((e) => wait(e.id, e.on, e.ms, nth))]);
  });

  /** Walks from one place until an end, or until `until`, where a way beside others meets them. */
  const walk = (id: string, facts: Facts, until: string | null): Effect.Effect<Ended, TurnedDown, R | Run> => Effect.suspend(() => {
    if (id === until) return Effect.succeed({ end: id, facts });
    const p = at(id), nth = visit(id), on = (to: string, more: Facts = {}) => walk(to, { ...facts, ...more }, until);
    switch (p.kind) {
      case "end": return Effect.succeed({ end: id, facts });
      case "start": return on(p.out[0]!.to);
      case "message": case "time": return Effect.flatMap(wait(id, p.kind, p.ms, nth), (came) => on(p.out[0]!.to, came.facts));
      case "choice": {
        const fits = p.out.find((f) => f.when && facts[f.when.field] === f.when.is) ?? p.out.find((f) => f.id === p.otherwise) ?? p.out[0]!;
        return on(fits.to);
      }
      case "parallel": {
        if (p.out.length === 1) return on(p.out[0]!.to);
        const join = joinOf(chart, p)!;
        return Effect.flatMap(Effect.forEach(p.out, (f) => walk(f.to, facts, join), { concurrency: "unbounded" }), (ways) => on(join, Object.assign({}, ...ways.map((w) => w.facts)) as Facts));
      }
      case "first-of": {
        // Each thing it waits for counts as visited, come or not, so the next time round every one of them waits anew.
        const waiting = p.out.map((f) => at(f.to)), counts = new Map(waiting.map((w) => [w.id, (visits.get(w.id) ?? 0) + 1]));
        return Effect.flatMap(firstOf(`${id}/${nth}/first`, waiting.map((w) => wait(w.id, w.kind === "time" ? "time" : "message", w.ms, counts.get(w.id)!))), (came) => {
          for (const [w, n] of counts) visits.set(w, n);
          passed(came.from, counts.get(came.from)!);
          return on(at(came.from).out[0]!.to, came.facts);
        });
      }
      case "service": case "user": return Effect.flatMap(task(p, nth, facts), (came) => {
        const edge = p.edges.find((e) => e.id === came.from);
        if (edge) passed(edge.id, nth);
        return on(edge ? edge.to : p.out[0]!.to, came.facts);
      });
    }
  });
  return walk(chart.start, {}, null);
};
