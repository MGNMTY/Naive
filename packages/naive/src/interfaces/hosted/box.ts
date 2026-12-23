// One hosted box, whatever it runs on: it wakes by taking its lines back, admits signed acts, answers readers who are in it,
// and keeps itself up to date when nobody asks. The Durable Object around it is box-object.ts.
import { Cause, Context, Effect, Layer, Option, Stream } from "effect";
import { Keys } from "../../../../kernel/src/ports/keys.ts";
import { HostStopped } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { lineOfAct } from "../../../../kernel/src/ports/timeline-sql.ts";
import { signedBytes, StoreFailed } from "../../../../kernel/src/ports/timeline.ts";
import { hostLookups } from "../../platform/graph/lookups.ts";
import { sealPayload } from "../../platform/graph/payload-sealed.ts";
import { timelineRecords } from "../../platform/graph/records-timeline.ts";
import type { RecordAt } from "../../store/records.ts";
import { answer, answered, FOUND, noBusiness, readEnvelope, refusal } from "./answers.ts";
import type { Site } from "./approval.ts";
import type { BoxKind } from "./boxes.ts";
import { judgeOver } from "./judge.ts";
import { type LifeSettings, lifeOf } from "./life.ts";
import { readRefusal } from "./reader.ts";
import { boxWorld, MEANING, NOBODY } from "./world.ts";

export interface BoxSettings extends LifeSettings {
  readonly kinds: readonly BoxKind[];
  /** Where the passkeys of the people in it are used. */
  readonly site: Site;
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

const shown = (r: RecordAt) => (r._tag === "Erased" ? { id: r.id, erased: true } : { id: r.id, value: r.value, version: r.version, line: r.line });

export const HostedBoxLive = (settings: BoxSettings) => Layer.effect(HostedBox, Effect.gen(function* () {
  const { box, kinds, site } = settings, keys = yield* Keys;
  const judge = judgeOver(kinds, site), types = kinds.flatMap((k) => k.types.map((t) => t.type)), looksUp = types.some((t) => (t.needs?.lookups ?? []).length > 0);
  const life = yield* lifeOf(settings, Effect.gen(function* () {
    const lookups = yield* hostLookups(types, MEANING, keys.lookups);
    return { lookups, records: yield* timelineRecords(MEANING, lookups), world: yield* boxWorld(kinds) };
  }));
  /** The box awake for whoever asks. Its lookups may have fallen behind while it slept, and nobody waits for them. */
  const awake = Effect.gen(function* () {
    const slept = yield* life.asleep, now = yield* life.wake;
    if (slept && looksUp) yield* settings.wakeIn(settings.soonMillis);
    return now;
  });

  /** Takes one act. Only the platform's own object asks for a founding (platform.ts), so no box is there that it does not know. */
  const admit = Effect.fn("hosted/admit")(function* (text: string, founding: boolean) {
    const act = Option.getOrNull(readEnvelope(text));
    if (act === null) return refusal("malformed", "an act is a signed envelope");
    // Nothing is stored and no key is made for a box until an act that founds it holds.
    if (!(yield* life.begun)) { if (founding) yield* judge(box, NOBODY, act); else return noBusiness(box); }
    const { host, over, made: { world } } = yield* awake, before = yield* over(lineOfAct(act.id));
    const land = Effect.gen(function* () {
      const now = yield* world, { parts, makes, kind: _, passkey: __, ...judged } = yield* judge(box, now, act);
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

  const read = Effect.fn("hosted/read")(function* (path: string, of: string, id: string | undefined, headers: Headers) {
    if (!(yield* life.begun)) return noBusiness(box);
    const { host, made: { records, world } } = yield* awake, now = yield* world;
    if (now.kind === null) return noBusiness(box);
    const no = readRefusal(box, site, now, path, headers);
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
    if (request.method === "POST" && (path === "acts" || path === FOUND)) return yield* admit(yield* Effect.tryPromise({ try: () => request.text(), catch: (cause) => new StoreFailed({ op: "read the request", cause }) }), path === FOUND);
    if (request.method === "GET" && path === FOUND) return answer({ founded: (yield* life.begun) && (yield* (yield* awake).made.world).kind !== null });
    const [, type, id] = /^records\/([a-z0-9-]+)(?:\/([^/]+))?$/.exec(path) ?? [];
    if (request.method !== "GET" || type === undefined) return refusal("no-such-path", "there is nothing here");
    return yield* read(path, type, id && decodeURIComponent(id), request.headers);
  });

  return {
    serve: (request) => answered(box, route(request)),
    tick: Effect.gen(function* () {
      if (!(yield* life.begun)) return null;
      const { host, made: { lookups } } = yield* life.wake;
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
