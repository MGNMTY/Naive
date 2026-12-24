// Work that touches the world, beside the pure machine. `settle` reads what the timeline owes and starts it, once
// each, however often it is called: after every admission, when the alarm rings, and when a host starts again.

import { randomUUID } from "node:crypto";
import { Cause, Clock, Context, Data, Duration, Effect, Exit, Layer, Option, Schedule, Schema } from "effect";
import * as Activity from "effect/workflow/Activity";
import * as DurableClock from "effect/workflow/DurableClock";
import * as DurableDeferred from "effect/workflow/DurableDeferred";
import * as Workflow from "effect/workflow/Workflow";
import { provesKept } from "../client/kept.ts";
import { admit, destroyKeys, Host, modelAt, Peers } from "../door/index.ts";
import type { Instant, NodeId } from "../machine/machine.ts";
import { answers, Timeline, type Envelope } from "../ports/timeline.ts";
import { runsOwed, sealPart, unsealPart, type Change } from "../reads/index.ts";
import { KindRegistry } from "../registry/kind-registry.ts";
import { effectOf, messageOf, prevOf, SEND, sendAgainAt } from "./message.ts";
import { Cancelled, Failed, Reason, type Program } from "../runs/program.ts";
import { attemptOf, idOf, RUN, runNode, RunKey } from "../runs/run-key.ts";
import type { RunData, RunState } from "../runs/run-kind.ts";

/** What the runner says, before the host signs it. */
export interface Report { readonly id: string; readonly source: string; readonly time: Instant; readonly events: Envelope["events"]; readonly changes: readonly Change[] }
/** What a host fills: the runner's signature, and one alarm for each executable model. */
export const Runner = Context.Service<"kernel/Runner", {
  readonly sign: (report: Report) => Effect.Effect<Envelope>;
  /** Rings once at this time and calls `settle`. Null when nothing is due. A later call replaces it. */
  readonly alarm: (at: Instant | null) => Effect.Effect<void>;
}>("kernel/Runner");

/** A line owes a program that no kind of this release brings. */
export class ProgramMissing extends Data.TaggedError("ProgramMissing")<{ readonly program: string; readonly node: string }> {}

/** The door refused how a run ended, so the run would read as open for ever. */
export class EndRefused extends Data.TaggedError("EndRefused")<{ readonly run: string; readonly end: string }> {}

const nowIs = Effect.map(Clock.currentTimeMillis, (t) => new Date(t).toISOString() as Instant);

/** One run as the timeline has it. */
const readRun = Effect.fnUntraced(function* (key: RunKey) {
  const lines = yield* (yield* Timeline).lines, own = (yield* modelAt(lines, yield* nowIs)).own.get(runNode(key));
  return { s: (own?.s ?? "absent") as RunState, data: own?.data as RunData | undefined };
});
/** A store that failed is asked again, so a run waits for it and never ends on it. */
const again = Schedule.min([Schedule.exponential("1 second"), Schedule.spaced("1 minute")]);
const until = <A, E extends { readonly _tag: string }, R>(ask: Effect.Effect<A, E, R>) => Effect.orDie(Effect.retry(ask, again));

/**
 * An outside service's words may be about the person the work is for, and the engine keeps every result it is handed in
 * a store no erasure reaches. So a reason goes in sealed, as a line's parts are, and comes out only to be told.
 */
const hide = (key: RunKey, why: string) => until(Effect.gen(function* () {
  const { people, wordless } = yield* modelAt(yield* (yield* Timeline).lines, yield* nowIs), node = key.node as NodeId;
  const of = people.get(node) ?? people.get(runNode(key)) ?? null, theirs = of === null ? null : yield* (yield* Host).keys.keyOf(of);
  if (theirs) return { of, text: sealPart({ salt: "", text: why }, theirs) };
  return { of: null, text: of === null && !wordless.has(node) ? why : "" };
}));
/** The reason, or nothing once the person it is about was erased. */
const show = ({ of, text }: Reason) => (of === null ? Effect.succeed(text) : until(Effect.gen(function* () {
  const theirs = yield* (yield* Host).keys.keyOf(of);
  return theirs ? unsealPart(text, theirs).text : "";
})));

const FORGOT = "the host lost its memory of this run";
/** One engine's memory of a run. An engine that forgot the run starts a new one, and the door then judges its reports afresh. */
const life = Activity.make({ name: "life", success: Schema.String, execute: Effect.sync(() => randomUUID()) });
/** Reports an event of the run. False when the door refused it, because the run is not where the report supposes. */
const tell = Effect.fnUntraced(function* (key: RunKey, event: string, set: Change["set"] = {}, step = "") {
  const id = `${idOf(key)}/${yield* life}/${event}/${step}`;
  return yield* Activity.make({ name: `tell/${event}/${step}`, success: Schema.Boolean, execute: until(Effect.gen(function* () {
    if ((yield* (yield* Timeline).lines).some((l) => l.envelope.id === id)) return true;
    const envelope = yield* (yield* Runner).sign({ id, source: key.source, time: yield* nowIs, events: [{ node: runNode(key), kind: RUN, event, seen: 0, override: null }], changes: [{ set, removed: [] }] });
    return yield* admit(envelope).pipe(Effect.as(true), Effect.catchTag("Refused", (e) => (e.rule === "rate-limited" ? Effect.fail(e) : Effect.succeed(false))));
  })) });
});

/** The program that carries one run from its cause to its end. */
const Run = Workflow.make("kernel/Run", { payload: RunKey, idempotencyKey: idOf });
/** What a person says to a run that waits for them, for each time it asks. */
const approval = (asked: number) => DurableDeferred.make(`approval/${asked}`, { success: Schema.Literals(["approved", "cancelled"]) });
/** Where the run stands, as the timeline has it now. `since` is when it last started. */
const Stands = Schema.Struct({ s: Schema.String, cancel: Schema.Boolean, asked: Schema.Int, since: Schema.Number });
const stands = (key: RunKey, when: string | number) => Activity.make({ name: `stands/${when}`, success: Stands, execute: until(Effect.gen(function* () {
  const { s, data } = yield* readRun(key), lines = yield* (yield* Timeline).lines, node = runNode(key);
  const start = lines.findLast((l) => l.outcome._tag === "moved" && l.envelope.events.some((e) => e.node === node && e.event === "start"));
  return { s, cancel: data?.cancel ?? false, asked: data?.asked ?? 0, since: start ? Date.parse(start.recordedAt) : 0 };
})) });

const run = Effect.fnUntraced(function* (key: RunKey) {
  const effect = effectOf(yield* KindRegistry, key.program);
  if (!effect) return yield* Effect.die(new ProgramMissing({ program: key.program, node: key.node }));
  if (key.attempt === undefined && !(yield* first(key, effect.approval === "person"))) return;
  // Refused, the run is past its start, so the engine that started it is gone: what the steps did is read back.
  if (!(yield* tell(key, "start"))) {
    if (yield* Activity.make({ name: "over", success: Schema.Boolean, execute: until(Effect.map(readRun(key), ({ s }) => s === "cancelled")) })) return;
    yield* tell(key, "lose", { why: FORGOT });
    yield* tell(key, "ask");
  }
  const outcome = yield* Effect.gen(function* () { yield* effect.message ? relay(key, effect.bound.seconds) : effect.program.execute(key); }).pipe(Effect.match({ onSuccess: () => null, onFailure: (e) => e }));
  const ended = yield* outcome === null ? tell(key, "finish")
    : outcome._tag === "Failed" ? tell(key, "fail", { why: yield* show(outcome.why), stays: outcome.stays, ...(outcome.final ? { final: true } : {}) })
    : tell(key, "stop", { stays: outcome.stays });
  // A person dropped a message nobody answered, and their act ended the run.
  if (!ended && (yield* stands(key, "end")).s !== "cancelled") return yield* Effect.die(new EndRefused({ run: runNode(key), end: outcome?._tag ?? "Done" }));
});
/** Before a first try: the run is on the timeline, and a person has approved it if it needs one. False when they cancelled it. A later try starts from the retry a person signed. */
const first = Effect.fnUntraced(function* (key: RunKey, needs_person: boolean) {
  // A line a person signed is their approval. A timer or an agent's own line approves nothing.
  const approved = yield* Activity.make({ name: "approved", success: Schema.Boolean, execute: until(Effect.gen(function* () {
    const { cause } = key;
    return cause._tag === "Line" && (yield* (yield* Timeline).lines).some((l) => l.envelope.id === cause.envelope && l.envelope.entryclass === "act");
  })) });
  yield* tell(key, "owe", { key, needs_person, approved });
  if (needs_person && !approved) {
    yield* tell(key, "hold");
    if ((yield* DurableDeferred.await(approval((yield* stands(key, "held")).asked))) === "cancelled") return false;
  }
  return true;
});

// ---------------------------------------------------------------- a message to another model

const Said = Schema.Struct({ is: Schema.Literals(["kept", "refused", "gone", "early", "nothing", "erased"]), why: Reason, at: Schema.Number });
/**
 * Hands the message to the other model once. Its line was kept outside this host before the run began (`settle`). What
 * does not prove it was kept there is no answer. The message is made for each send and never kept beside the lines,
 * where an erasure would not reach it.
 */
const send = Effect.fnUntraced(function* (key: RunKey, prev: string | null, seconds: number) {
  const said = (is: typeof Said.Type["is"], why = "") => ({ is, why }), message = yield* until(messageOf(key, prev));
  if (message === null) return { is: "erased" as const, why: { of: null, text: "somebody it was about was erased" }, at: 0 };
  const peers = yield* Peers, { to } = message.message!;
  const what = yield* Effect.gen(function* () {
    const answer = yield* peers.deliver(to, message), theirs = yield* peers.key(to);
    if (theirs === null || !provesKept(message, answer, theirs)) return said("nothing", `the answer is not ${to}'s receipt for this message`);
    return answer.outcome._tag === "refused" ? said("refused", `${to} refused it: ${answer.outcome.rule}`) : said("kept");
  }).pipe(
    Effect.timeoutOrElse({ duration: Duration.seconds(seconds), orElse: () => Effect.succeed(said("nothing", `no answer in ${seconds} seconds`)) }),
    Effect.catchTags({ NotNow: (e) => Effect.succeed(said("nothing", e.why)), TooEarly: (e) => Effect.succeed(said("early", `${to} waits for ${e.waits}`)), Gone: () => Effect.succeed(said("gone", `${to} is deleted`)) }),
    Effect.catchDefect((d) => Effect.succeed(said("nothing", `the call broke: ${String(d)}`))),
  );
  return { is: what.is, why: yield* hide(key, what.why), at: yield* Clock.currentTimeMillis };
});
/**
 * Sends a run's message until the other model answers, a person cancels it, or seven days are over and a person says
 * whether to go on. Sending it again is safe, also in a later try, because the other door admits one id once (models/two-doors, unkeyed).
 */
const relay = Effect.fnUntraced(function* (key: RunKey, seconds: number) {
  const before = (n: number) => Activity.make({ name: `prev/${n}`, success: Schema.NullOr(Schema.String), execute: until(Effect.flatMap(nowIs, (now) => prevOf(key, now))) });
  let prev = yield* before(0);
  for (let n = 0, attempts = 0; ; n++) {
    const now = yield* stands(key, n), asking = now.s === "reconciling";
    if (now.s === "held") {
      if ((yield* DurableDeferred.await(approval(now.asked))) === "cancelled") return yield* new Cancelled({ stays: [SEND] });
      yield* tell(key, "start", {}, `${n}`);
      attempts = 0;
      continue;
    }
    if (now.cancel) return yield* new Cancelled({ stays: asking ? [SEND] : [] });
    const said = yield* Activity.make({ name: `${SEND}/${n}`, success: Said, execute: send(key, prev, seconds) });
    if (said.is === "refused") return yield* new Failed({ why: said.why, stays: [SEND], final: true });
    if (said.is === "gone") return yield* new Failed({ why: said.why, stays: [] });
    if (said.is === "erased") return yield* new Failed({ why: said.why, stays: asking ? [SEND] : [] });
    if (said.is === "kept") { if (asking) yield* tell(key, "resume", {}, `${n}`); return; }
    if (!asking) { yield* tell(key, "lose", { why: yield* show(said.why) }, `${n}`); yield* tell(key, "ask", {}, `${n}`); }
    const again = sendAgainAt(now.since, said.at, attempts++);
    if (again === null) { yield* tell(key, "giveup", { why: `no answer in seven days: ${yield* show(said.why)}`, stays: [SEND] }, `${n}`); continue; }
    yield* DurableClock.sleep({ name: `again/${n}`, duration: Duration.millis(again - said.at) });
    // The other door has no line for one it calls early, so what this one waits for may be named afresh.
    if (said.is === "early") prev = yield* before(n + 1);
  }
}, Effect.catchDefect((d) => Effect.fail(new Failed({ why: { of: null, text: `the message broke: ${String(d)}` }, stays: [] }))));

// ---------------------------------------------------------------- what a program calls

/** The work did not happen, and the program knows it did not. */
export class NotDone extends Data.TaggedError("NotDone")<{ readonly why: string }> {}
/** The world was asked and its answer never came, so the work may have happened. */
export class Lost extends Data.TaggedError("Lost")<{ readonly why: string }> {}

/** Calls this process was about to make. A call with no ticket here may have been made by a process that is gone. */
export const Tickets = Context.Service<"kernel/Tickets", Set<string>>("kernel/Tickets");
/** The programs this process has a body for, each with the services it named that nothing here provides. */
export const Bodies = Context.Service<"kernel/Bodies", Map<string, readonly string[]>>("kernel/Bodies");
/** What one process has of its own. */
export const processLayer = Layer.mergeAll(Layer.sync(Tickets, () => new Set<string>()), Layer.sync(Bodies, () => new Map<string, readonly string[]>()));

/** A kind's program that this process cannot run: it has no body here, or a service it named has no layer. */
export class NotPerformed extends Data.TaggedError("NotPerformed")<{ readonly program: string; readonly why: string }> {}
/** Fails when a kind of this model starts a program that nothing here can run. A host asks once, before it takes an act. A message needs no body. */
export const ready = Effect.gen(function* () {
  const { kinds } = yield* KindRegistry, bodies = yield* Bodies;
  for (const { program } of [...kinds.values()].flatMap((k) => k.effects.filter((e) => !e.message))) {
    const lacks = bodies.get(program._tag);
    if (lacks?.length === 0) continue;
    return yield* new NotPerformed({ program: program._tag, why: lacks ? `it needs ${lacks.join(" and ")}, and nothing here provides that` : `nothing here gives it a body${program.needs.length ? `, or provides ${program.needs.map((s) => s.key).join(" and ")}` : ""}` });
  }
});

export interface Step<R1, R2, R3> {
  readonly name: string;
  readonly run: Effect.Effect<void, NotDone | Lost, R1>;
  /** Asks the world whether it happened. Null while the world does not say, as when asking breaks; false only when it never will have. */
  readonly happened: Effect.Effect<boolean | null, never, R2>;
  /** Safe to run twice, and run again when it breaks. "stays" when nothing can undo it. */
  readonly undo: Effect.Effect<void, never, R3> | "stays";
}
const Called = Schema.Struct({ is: Schema.Literals(["done", "not-done", "lost"]), why: Reason });

/**
 * Gives a program its body. The body touches the world only through `step`, which starts nothing after a cancel, calls
 * the world at most once and reads a lost answer back. When the body ends without its work, each finished step that
 * can be undone is, newest first. It may need the services its program names, and what the kernel gives a step.
 */
export const perform = <Tag extends string, N>(program: Program<Tag, N>, body: (
  key: RunKey, step: <R1 = never, R2 = never, R3 = never>(it: Step<R1, R2, R3>) => Effect.Effect<void, NotDone | Cancelled, R1 | R2 | R3 | StepServices>,
) => Effect.Effect<void, NotDone | Cancelled, NoInfer<N> | StepServices>) => Layer.mergeAll(Layer.effectDiscard(Effect.gen(function* () {
  const has = yield* Effect.context<N>();
  (yield* Bodies).set(program._tag, program.needs.filter((s) => Option.isNone(Context.getOption(has, s))).map((s) => s.key));
})), program.toLayer((key) => {
  const run: Performing = { key, stays: [], stood: new Set(), doubt: false, missing: [] };
  // An engine that forgot this run is told what each step did by the world, because it cannot say which it had begun.
  return Activity.make({ name: "doubt", success: Before, execute: until(Effect.map(readRun(key), ({ s, data }) => ({ doubt: s !== "running" && s !== "cancelling", stood: data?.stays ?? [] }))) }).pipe(
    Effect.tap(({ stood }) => Effect.sync(() => { run.stays.push(...stood); for (const name of stood) run.stood.add(name); })),
    Effect.andThen(({ doubt }) => body(key, (it) => stepOf({ ...run, doubt })(it as never) as never)),
    Effect.andThen(Effect.suspend(() => (run.missing.length === 0 ? Effect.void : Effect.flatMap(cancelled(key, "end"), (yes): Effect.Effect<never, NotDone | Cancelled> =>
      Effect.fail(yes ? new Cancelled({ stays: [...run.stays] }) : new NotDone({ why: `${FORGOT}, and the world says ${run.missing.join(", ")} did not happen` })))))),
    Effect.catchTag("NotDone", (e) => Effect.flatMap(hide(key, e.why), (why) => Effect.fail(new Failed({ why, stays: [...run.stays] })))),
    Effect.catchDefect((d) => Effect.flatMap(hide(key, `the program broke: ${String(d)}`), (why) => Effect.fail(new Failed({ why, stays: [...run.stays] })))),
  );
}));

/** What a try starts from. */
const Before = Schema.Struct({ doubt: Schema.Boolean, stood: Schema.Array(Schema.String) });
/** What a step itself needs, which the host and its engine provide. */
type StepServices = Effect.Services<ReturnType<ReturnType<typeof stepOf<never, never, never>>>>;
interface Performing { readonly key: RunKey; readonly stays: string[]; /** Finished in an earlier try, and nothing can undo them. */ readonly stood: Set<string>; readonly doubt: boolean; /** In doubt, the steps the world says did not happen. */ readonly missing: string[] }
const cancelled = (key: RunKey, when: string) => Activity.make({ name: `cancelled/${when}`, success: Schema.Boolean, execute: until(Effect.map(readRun(key), ({ data }) => data?.cancel ?? false)) });
const stepOf = <R1, R2, R3>({ key, stays, stood, doubt, missing }: Performing) => Effect.fnUntraced(function* (it: Step<R1, R2, R3>) {
  if (!doubt && (yield* cancelled(key, it.name))) return yield* new Cancelled({ stays: [...stays] });
  if (stood.has(it.name)) return;
  const seconds = effectOf(yield* KindRegistry, key.program)!.bound.seconds, ticket = `${idOf(key)}/${it.name}`;
  yield* Activity.make({ name: `ticket/${it.name}`, execute: Effect.map(Tickets, (t) => { t.add(ticket); }) });
  const doing = Effect.gen(function* () {
    const said = doubt ? { is: "lost" as const, why: { of: null, text: FORGOT } } : yield* Activity.make({ name: it.name, success: Called, execute: Effect.gen(function* () {
      if (!(yield* Tickets).delete(ticket)) return { is: "lost" as const, why: { of: null, text: "the host stopped during the call" } };
      return yield* it.run.pipe(
        Effect.as({ is: "done" as const, why: "" }),
        Effect.timeoutOrElse({ duration: Duration.seconds(seconds), orElse: () => Effect.fail(new Lost({ why: `no answer in ${seconds} seconds` })) }),
        Effect.catchTags({ NotDone: (e) => Effect.succeed({ is: "not-done" as const, why: e.why }), Lost: (e) => Effect.succeed({ is: "lost" as const, why: e.why }) }),
        Effect.catchDefect((d) => Effect.succeed({ is: "lost" as const, why: `the call broke: ${String(d)}` })),
        Effect.flatMap(({ is, why }) => Effect.map(hide(key, why), (sealed) => ({ is, why: sealed }))),
      );
    }) });
    const called = { is: said.is, why: yield* show(said.why) };
    if (called.is === "not-done") return yield* new NotDone({ why: called.why });
    if (called.is === "done") return true;
    yield* tell(key, "lose", { why: called.why }, it.name);
    yield* tell(key, "ask", {}, it.name);
    for (let n = 0; ; n++) {
      const happened = yield* Activity.make({ name: `happened/${it.name}/${n}`, success: Schema.NullOr(Schema.Boolean), execute: Effect.catchDefect(it.happened, () => Effect.succeed(null)) });
      // In doubt every later step is asked about too, so what the run says at its end leaves out nothing that stands.
      if (happened === false && doubt) { missing.push(it.name); return false; }
      if (happened === false) return yield* new NotDone({ why: `${called.why}, and the world says ${it.name} did not happen` });
      if (happened) return yield* Effect.as(tell(key, "resume", {}, it.name), true);
      yield* DurableClock.sleep({ name: `ask/${it.name}/${n}`, duration: Duration.minutes(Math.min(60, 2 ** n)) });
    }
  });
  const { undo } = it;
  // A host that stops interrupts the program, which goes on when a host starts. Only an end undoes.
  if (undo === "stays") { if (yield* doing) stays.push(it.name); return; }
  yield* Workflow.withCompensation(doing, (did, cause) => (!did || Cause.hasInterruptsOnly(cause) ? Effect.void : Activity.make({ name: `undo/${it.name}`, execute: Effect.orDie(Effect.retry(Effect.catchDefect(undo, () => Effect.fail("the undo broke")), again)) })));
});

/** What became of a held draft: a person accepted it and the line moved, or it was answered without a move. */
const Answered = Schema.Struct({ seq: Schema.Int, accepted: Schema.Boolean });
const Draft = Workflow.make("kernel/HeldDraft", { payload: { source: Schema.String, draft: Schema.Int }, success: Answered, idempotencyKey: (d) => `${d.source}/${d.draft}` });
const Answer = DurableDeferred.make("answer", { success: Answered });
/** Waits until a held draft is answered, for as long as that takes. */
export const answerTo = (source: string, draft: number) => Draft.execute({ source, draft });

// ---------------------------------------------------------------- what a host calls

/** The kernel's own programs. A product's come from its own layers. */
export const layer = Layer.mergeAll(Run.toLayer((key) => run(key)), Draft.toLayer(() => DurableDeferred.await(Answer)));

export const settle = Effect.fn("kernel/settle")(function* () {
  const host = yield* Host, registry = yield* KindRegistry, lines = yield* (yield* Timeline).lines, now = yield* nowIs;
  const last = lines.at(-1);
  if (last) yield* host.ship(last.seq);
  yield* destroyKeys(lines);
  const world = yield* modelAt(lines, now), stateOf = (key: RunKey) => world.own.get(runNode(key))?.s as RunState | undefined;
  for (const owed of runsOwed(host.source, lines, world.fired)) {
    const data = world.own.get(runNode(owed))?.data as RunData | undefined, key = attemptOf(owed, data?.attempt ?? 1), s = stateOf(key);
    if (s === "done" || s === "failed" || s === "settled") continue;
    // Nothing starts for somebody erased. What had begun goes on to its end.
    if ((s === undefined || s === "pending" || s === "held") && world.wordless.has(key.node as NodeId)) continue;
    if (!effectOf(registry, key.program)) return yield* new ProgramMissing({ program: key.program, node: key.node });
    if (s !== "cancelled") yield* Run.execute(key, { discard: true });
    if (!data?.asked || !(data.approved || s === "cancelled")) continue;
    const Approval = approval(data.asked);
    yield* DurableDeferred.succeed(Approval, { token: yield* DurableDeferred.tokenFromPayload(Approval, { workflow: Run, payload: key }), value: s === "cancelled" ? "cancelled" : "approved" });
  }
  for (const l of lines) {
    const draft = answers(l.envelope);
    if (draft === null) continue;
    yield* DurableDeferred.done(Answer, { token: yield* DurableDeferred.tokenFromPayload(Answer, { workflow: Draft, payload: { source: host.source, draft } }), exit: Exit.succeed({ seq: l.seq, accepted: l.outcome._tag === "moved" }) });
  }
  const due = [...world.own.values()].flatMap((n) => (n.waiting ?? []).map((w) => w.due)).sort()[0] ?? null;
  yield* (yield* Runner).alarm(due);
  return { due };
});

/** Admits an envelope and starts what its line owes. */
export const act = Effect.fnUntraced(function* (envelope: Envelope) {
  const answer = yield* admit(envelope);
  yield* settle();
  return answer;
});
