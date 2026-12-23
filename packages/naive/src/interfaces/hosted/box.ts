// One hosted box, whatever it runs on: it wakes by taking its lines back, admits signed acts, answers readers who are in it,
// and keeps itself up to date when nobody asks. The Durable Object around it is box-object.ts.
import { Cause, Context, Effect, Layer, Option, Schema, Scope, Semaphore, Stream } from "effect";
import { Cipher } from "../../../../kernel/src/ports/cipher.ts";
import { Keys } from "../../../../kernel/src/ports/keys.ts";
import { Outside, within } from "../../../../kernel/src/ports/outside.ts";
import { SqlStore } from "../../../../kernel/src/ports/sql.ts";
import { HostStopped, shippingHost, TimelineHost } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { lineOfAct, sqlTimeline } from "../../../../kernel/src/ports/timeline-sql.ts";
import { Envelope, signedBytes, StoreFailed, Timeline } from "../../../../kernel/src/ports/timeline.ts";
import { hostLookups } from "../../platform/graph/lookups.ts";
import { sealPayload } from "../../platform/graph/payload-sealed.ts";
import { timelineRecords } from "../../platform/graph/records-timeline.ts";
import type { RecordAt } from "../../store/records.ts";
import { answer, noBusiness, notNow, refusal } from "./answers.ts";
import type { BoxKind } from "./boxes.ts";
import { judgeOver } from "./judge.ts";
import { readRefusal } from "./reader.ts";
import { boxWorld, MEANING, NOBODY } from "./world.ts";

export interface BoxSettings {
  readonly box: string;
  readonly kinds: readonly BoxKind[];
  /** Lines that may wait to be shipped before the box takes no new act. */
  readonly unshipped: number;
  /** How long R2 and the key store have to answer one call. */
  readonly answerMillis: number;
  /** How soon the box is woken when there is work nobody waits for, and when that work failed. */
  readonly soonMillis: number;
  readonly againMillis: number;
  /** Wakes this box in so many milliseconds, or sooner when it was to be woken sooner, though this process ends now. */
  readonly wakeIn: (millis: number) => Effect.Effect<void, StoreFailed>;
}
export interface HostedBoxShape {
  /** Answers one request. Whatever goes wrong, whoever asked is told only what they may hear. */
  readonly serve: (request: Request) => Effect.Effect<Response>;
  /** Does what waits: ships lines, keeps the lookups current, and asks to be woken again when anything is left or failed. */
  readonly tick: Effect.Effect<void, StoreFailed>;
}
export const HostedBox = Context.Service<"naive/HostedBox", HostedBoxShape>("naive/HostedBox");

/** The most turns of the lookups in one waking, so one alarm never runs into the time limit of the runtime. */
const TURNS = 200;
/** A box whose lines outside are another history's serves nobody until a person looked, so it asks again seldom. */
const STOPPED = 3_600_000;
/** Acts that land at once are judged again until each is judged against the lines before it. */
const TRIES = 50;

const readEnvelope = Schema.decodeUnknownOption(Schema.fromJsonString(Envelope), { onExcessProperty: "error" });
const shown = (r: RecordAt) => (r._tag === "Erased" ? { id: r.id, erased: true } : { id: r.id, value: r.value, version: r.version, line: r.line });

export const HostedBoxLive = (settings: BoxSettings) => Layer.effect(HostedBox, Effect.gen(function* () {
  const { box, kinds } = settings, store = yield* SqlStore, outside = yield* Outside, keys = yield* Keys, cipher = yield* Cipher, scope = yield* Effect.scope;
  const judge = judgeOver(kinds), types = kinds.flatMap((k) => k.types.map((t) => t.type)), looksUp = types.some((t) => (t.needs?.lookups ?? []).length > 0);

  /** The box awake: it holds every line it ever shipped. */
  const build = Effect.gen(function* () {
    const host = shippingHost({ unshipped: settings.unshipped, answerMillis: settings.answerMillis, later: settings.wakeIn(settings.soonMillis) });
    const base = Context.make(SqlStore, store).pipe(Context.add(Outside, outside), Context.add(Cipher, cipher));
    const awake = Context.merge(base, yield* Layer.build(Layer.provideMerge(host, sqlTimeline())).pipe(Effect.provide(base), Scope.provide(scope)));
    const over = Effect.provide(awake);
    const lookups = yield* over(hostLookups(types, MEANING, keys.lookups)), records = yield* over(timelineRecords(MEANING, lookups)), world = yield* over(boxWorld(kinds));
    return { host: Context.get(awake, TimelineHost), timeline: Context.get(awake, Timeline), over, lookups, records, world };
  });
  const waking = Semaphore.makeUnsafe(1);
  let life: Effect.Success<typeof build> | null = null;
  /** A waking that fails leaves nothing behind, and the next request tries again. */
  const wake = Effect.suspend(() => (life ? Effect.succeed(life) : Effect.tap(build, (built) => Effect.sync(() => { life = built; })))).pipe(waking.withPermit);

  /** Whether anyone founded this box. It is asked before anything is stored for it, so an id nobody founded leaves nothing. */
  const founded = Effect.gen(function* () {
    if (life) return true;
    const here = yield* store.transact((run) => run("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'line'").length > 0 && run("SELECT 1 FROM line LIMIT 1").length > 0).pipe(Effect.mapError((cause) => new StoreFailed({ op: "look for lines", cause })));
    return here || (yield* within(settings.answerMillis)("outside list", outside.list("lines", ""))).length > 0;
  });
  /** The box awake for whoever asks. Its lookups may have fallen behind while it slept, and nobody waits for them. */
  const awake = Effect.gen(function* () {
    const slept = life === null, now = yield* wake;
    if (slept && looksUp) yield* settings.wakeIn(settings.soonMillis);
    return now;
  });

  const admit = Effect.fn("hosted/admit")(function* (text: string) {
    const act = Option.getOrNull(readEnvelope(text));
    if (act === null) return refusal("malformed", "an act is a signed envelope");
    // Nothing is stored and no key is made for a box until an act that founds it holds.
    if (!(yield* founded)) yield* judge(box, NOBODY, act);
    const { host, over, world } = yield* awake, before = yield* over(lineOfAct(act.id));
    const land = Effect.gen(function* () {
      const now = yield* world, { parts, makes, ...judged } = yield* judge(box, now, act);
      yield* Effect.forEach(makes, keys.make, { discard: true });
      return yield* host.send({ ...judged, envelope: { ...act, payload: (yield* over(sealPayload(parts))).payload } }, now.head);
    });
    // The very same act is answered as it was, though its key was revoked since. No line lands after -1, so none is written.
    const told = before !== null && before.envelope.signature === act.signature && signedBytes(before.envelope) === signedBytes(act)
      ? yield* host.send(before, -1) : yield* Effect.retry(land, { while: (e) => e._tag === "HeadMoved", times: TRIES });
    if (told._tag === "Kept") return answer({ waits: true, message: "the act is kept and not confirmed yet; send the same again" }, 202);
    const { seq, recordedAt, hash, outcome } = told.line;
    return answer({ receipt: { box, seq, recordedAt, hash, outcome } });
  });

  const read = Effect.fn("hosted/read")(function* (path: string, of: string, id: string | undefined, header: string | null) {
    if (!(yield* founded)) return noBusiness(box);
    const { host, records, world } = yield* awake, now = yield* world;
    if (now.kind === null) return noBusiness(box);
    const no = readRefusal(box, now, path, header);
    if (no !== null) return refusal(no.rule, no.message);
    const type = now.kind.types.find((t) => t.type.id === of)?.type;
    if (type === undefined) return refusal("no-such-type", `a ${now.kind.kind} keeps no ${of}`);
    if (id === undefined) return answer({ records: (yield* records.list(type)).map(shown) });
    const found = Option.getOrNull(yield* records.get(type, id)), node = `${of}/${id}`;
    if (found === null) return refusal("no-such-record", `there is no ${node}`);
    if (found._tag === "Erased") return refusal("erased", `${node} was erased`);
    // What an act that changes this record has to say it had read.
    const seen = yield* host.showOf(node).pipe(Stream.runFold(() => 0, (at, line) => line.nodeSeqs[node] ?? at));
    return answer({ record: { ...shown(found), seen } });
  });

  const route = Effect.fnUntraced(function* (request: Request) {
    const path = new URL(request.url).pathname.split("/").slice(3).join("/");
    if (request.method === "POST" && path === "acts") return yield* admit(yield* Effect.tryPromise({ try: () => request.text(), catch: (cause) => new StoreFailed({ op: "read the request", cause }) }));
    const [, type, id] = /^records\/([a-z0-9-]+)(?:\/([^/]+))?$/.exec(path) ?? [];
    if (request.method !== "GET" || type === undefined) return refusal("no-such-path", "there is nothing here");
    return yield* read(path, type, id && decodeURIComponent(id), request.headers.get("x-naive-signature"));
  });

  return {
    serve: (request) => route(request).pipe(
      Effect.catchTags({
        Refused: (e) => Effect.succeed(refusal(e.rule, e.message)),
        Unsigned: (e) => Effect.succeed(refusal("unsigned", e.why)),
        KeyInactive: (e) => Effect.succeed(refusal("key-inactive", `${e.key} is not active, so what it signs does not count`)),
        SubjectMoved: (e) => Effect.succeed(refusal("stale", `${e.node} was read at ${e.seen} and is at ${e.now} now; read it again`)),
        IdReused: (e) => Effect.succeed(refusal("id-reused", `${e.id} is the id of another act`)),
        OverLimit: (e) => Effect.succeed(refusal("too-large", `an act holds ${e.limit} bytes at most, and this one has ${e.bytes}`)),
      }),
      // What is left is the platform's own trouble. Its reason holds names of keys and records, never what one says.
      Effect.catchCause((cause) => Effect.as(Effect.logWarning("a box could not answer", box, Cause.pretty(cause)), notNow()))),
    tick: Effect.gen(function* () {
      if (!(yield* founded)) return null;
      const { host, lookups } = yield* wake;
      yield* host.ship;
      for (let turn = 0; turn < TURNS; turn++) {
        const wait = yield* lookups.keep;
        if (wait !== 0) return wait;
      }
      return 0;
    }).pipe(
      Effect.catchCause((cause) => {
        const stopped = Option.getOrNull(Cause.findErrorOption(cause)) instanceof HostStopped;
        return Effect.as(Effect.logWarning("a box could not catch up", box, Cause.pretty(cause)), stopped ? STOPPED : settings.againMillis);
      }),
      Effect.flatMap((wait) => (wait === null ? Effect.void : settings.wakeIn(wait)))),
  };
}));
