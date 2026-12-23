// The platform's own object: which boxes there are, in which region, and which account founded each. It is one Durable
// Object with a timeline of its own, as every box has (D13, accounts-and-businesses.md section 4).
//
//   a founding arrives ->  line: box/<id> found (provisioning), account/<id> amended  ->  the box is asked to be founded
//                      ->  line: box/<id> provisioned (active)
//
// Each step reads what is there, so any of them may run twice. The founding act proves itself, so an account alone founds
// nothing, and this object signs nothing for anyone. When it was cut off after the first line, its alarm asks the box whether
// it was founded and writes the second. It cannot found the box itself: the act names its founder, so it is not kept here,
// and the founder's device sends it again.
import { createHash, randomBytes } from "node:crypto";
import { Cause, Data, Effect, Layer, Option, Schema, Stream } from "effect";
import { Keys } from "../../../../kernel/src/ports/keys.ts";
import { SqlStore } from "../../../../kernel/src/ports/sql.ts";
import { HostStopped } from "../../../../kernel/src/ports/timeline-shipping.ts";
import { linesOf, nodesMovedOnce } from "../../../../kernel/src/ports/timeline-sql.ts";
import { type Judged, StoreFailed } from "../../../../kernel/src/ports/timeline.ts";
import { nowIso } from "../../platform/clock.ts";
import { type Part, partDigest, payloadDigest } from "../../platform/graph/payload-parts.ts";
import { sealPayload } from "../../platform/graph/payload-sealed.ts";
import { Refused } from "../../core/effect/errors.ts";
import { keyIdOf } from "../../core/signing.ts";
import { PasskeyChange } from "./acts.ts";
import { answer, answered, FOUND, readEnvelope, refusal } from "./answers.ts";
import { notApproved } from "./approval.ts";
import { type BoxSettings, HostedBox } from "./box.ts";
import { BUSINESS_KEY, PLATFORM, regionOf } from "./boxes.ts";
import { judgeOver } from "./judge.ts";
import { lifeOf } from "./life.ts";
import { NOBODY, recordNow } from "./world.ts";

/** The header the front puts the account in, after it threw away one that came from outside. */
export const ACCOUNT = "x-naive-account";
/** The boxes one account may found, its owner's own space among them. Proposed: the design names no number. */
export const MOST_BOXES = 20;
/** How often the alarm asks a box whether it was founded before it leaves that to the founder: about a day. */
const ASKS = 30;
const HOUR = 3_600_000;
/** Foundings that land at once are looked at again until each sees the lines before it. */
const TRIES = 50;

/** What is known of a box here: `box/<id>`. Nothing about who the founder is or what the business is called. */
export interface Listed { readonly id: string; readonly state: "provisioning" | "active"; readonly kind: "space" | "business"; readonly account: string; readonly person: string; readonly passkey: string }
/** What an account has founded: `account/<id>`, and its passkeys, one of which every later founding needs: the first, which its
 *  space goes back to, those that count now, those that were removed, and how many changes of them were told. */
interface Owner { readonly id: string; readonly space: string; readonly passkey: string; readonly boxes: number; readonly passkeys?: readonly string[]; readonly removed?: readonly string[]; readonly told?: number }
/** What the front tells an account of its own: their space, or null before it is founded. */
export interface OwnSpace { readonly box: string; readonly person: string; readonly state: Listed["state"] }

/** A box did not answer. */
class BoxSilent extends Data.TaggedError("BoxSilent")<{ readonly cause: unknown }> {}
/** Sends a request to one box. */
export type AskBox = (box: string, request: Request) => Promise<Response>;

const readChanges = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Struct({ changes: Schema.Array(PasskeyChange) })));
const VOCABULARY = createHash("sha256").update("the platform's boxes and accounts, version 1").digest("hex");
interface Change { readonly node: string; readonly event: string; readonly seen: number; readonly set: object }

export const HostedPlatformLive = (settings: BoxSettings, ask: AskBox) => Layer.effect(HostedBox, Effect.gen(function* () {
  const keys = yield* Keys, judge = judgeOver(settings.kinds, settings.site);
  const life = yield* lifeOf(settings, Effect.gen(function* () {
    const read = yield* recordNow, store = yield* SqlStore, here = Effect.provideService(SqlStore, store);
    return {
      /** A record as it is now, with how many lines moved it. */
      at: Effect.fnUntraced(function* <A>(kind: string, id: string) {
        const value = yield* read({ id: kind, paths: [] }, id);
        // What is read here was written here, so its shape is this file's own.
        return { value: value as unknown as A | null, seen: yield* linesOf(`${kind}/${id}`).pipe(Stream.runFold(() => 0, (n, line) => line.nodeSeqs[`${kind}/${id}`] ?? n), here) };
      }),
      /** The boxes with a first line and no second, and how often each was asked. */
      waiting: new Map((yield* here(nodesMovedOnce("box", 10_000))).map((node) => [node.slice("box/".length), 0])),
    };
  }));

  /** A line of this object's own. The parts name an account and its boxes, so they are encrypted as a box's are. */
  const lineOf = Effect.fnUntraced(function* (id: string, by: Pick<Judged["envelope"], "actor" | "entryclass" | "time">, changes: readonly [Change, ...Change[]]) {
    const parts = changes.map(({ set }): Part & { readonly key: string } => ({ salt: randomBytes(16).toString("hex"), text: JSON.stringify({ set, removed: [] }), key: BUSINESS_KEY }));
    const event = ({ node, event, seen }: Change) => ({ node, kind: node.slice(0, node.indexOf("/")), event, seen, override: null }), [first, ...rest] = changes;
    return {
      envelope: { ...by, id, source: PLATFORM, events: [event(first), ...rest.map(event)], accepts: null, payloadDigest: payloadDigest(parts.map(partDigest)), payload: (yield* sealPayload(parts)).payload, traceparent: null, signature: "" },
      outcome: { _tag: "moved", events: changes.map(() => ({ guardsHeld: [], overridden: [], timers: [] })) }, tableVersions: changes.map(() => ""), vocabulary: VOCABULARY,
    } satisfies Judged;
  });

  /** Writes the second line, once. */
  const provisioned = Effect.fnUntraced(function* (box: string) {
    const { host, timeline, over, made: { at, waiting } } = yield* life.wake;
    yield* Effect.gen(function* () {
      const { seq } = yield* timeline.head, { value, seen } = yield* over(at<Listed>("box", box));
      if (value === null || value.state === "active") return;
      yield* host.send(yield* over(lineOf(`provisioned-${box}`, { actor: "door", entryclass: "observation", time: nowIso() }, [{ node: `box/${box}`, event: "provisioned", seen, set: { state: "active" } }])), seq);
    }).pipe(Effect.retry({ while: (e) => e._tag === "HeadMoved" || e._tag === "SubjectMoved", times: TRIES }));
    waiting.delete(box);
  });
  const toBox = (box: string, method: string, body?: string) => Effect.tryPromise({
    // The answer is taken whole, because an object that ends while it answers would leave half of one.
    try: () => ask(box, new Request(`https://box/b/${box}/${FOUND}`, { method, ...(body === undefined ? {} : { body }) })).then((r) => r.text().then((text) => ({ status: r.status, text }))),
    catch: (cause) => new BoxSilent({ cause }),
  });

  const found = Effect.fn("hosted/platform.found")(function* (box: string, account: string, text: string) {
    const act = Option.getOrNull(readEnvelope(text));
    if (act === null) return refusal("malformed", "an act is a signed envelope");
    // The act proves itself before anything is stored: it is whole, it is signed, and a passkey approved the key that signed.
    const { kind, passkey } = yield* judge(box, NOBODY, act);
    if (passkey === null) return refusal("step-up", "a founding brings the passkey that founds it");
    // The first line of all needs this object's key, and no later one may have it made.
    if (!(yield* life.begun)) yield* keys.make(BUSINESS_KEY);
    const { host, timeline, over, made: { at, waiting } } = yield* life.wake;
    const listed = yield* Effect.gen(function* () {
      const { seq } = yield* timeline.head, there = yield* over(at<Listed>("box", box)), owner = yield* over(at<Owner>("account", account));
      if (there.value !== null) {
        const { value } = there;
        return value.account === account && value.person === act.actor && value.passkey === passkey.first && !(owner.value?.removed ?? []).includes(passkey.id) && value.kind === kind.kind ? value : yield* new Refused({ rule: "someone-elses", message: `${box} is somebody's already` });
      }
      if (kind.kind === "space" && owner.value !== null) return yield* new Refused({ rule: "has-space", message: "this account has its space already" });
      if (kind.kind !== "space" && owner.value === null) return yield* new Refused({ rule: "no-space", message: "a person's own space comes before their first organization" });
      // A session alone founds nothing under an account: it takes a passkey that goes back to the one its space was founded with.
      if (owner.value !== null && owner.value.passkey !== passkey.first) return yield* new Refused({ rule: "approval", message: "this passkey does not go back to the one this account's space was founded with" });
      if ((owner.value?.removed ?? []).includes(passkey.id)) return yield* new Refused({ rule: "approval", message: "this passkey was removed from the account" });
      if ((owner.value?.boxes ?? 0) >= MOST_BOXES) return yield* new Refused({ rule: "too-many", message: `one account founds ${MOST_BOXES} at most` });
      const value: Listed = { id: box, state: "provisioning", kind: kind.kind, account, person: act.actor, passkey: passkey.first };
      const told = yield* host.send(yield* over(lineOf(`found-${box}`, { actor: act.actor, entryclass: "act", time: act.time }, [
        // The proof that a person founded it is the act itself, which is the box's first line. This names it.
        { node: `box/${box}`, event: "found", seen: 0, set: { ...value, act: { id: act.id, payload_digest: act.payloadDigest, signature: act.signature } } },
        { node: `account/${account}`, event: "amend", seen: owner.seen, set: { ...owner.value, id: account, space: owner.value?.space ?? box, passkey: passkey.first, boxes: (owner.value?.boxes ?? 0) + 1 } satisfies Owner },
      ])), seq);
      waiting.set(box, 0);
      return told._tag === "Kept" ? null : value;
    }).pipe(Effect.retry({ while: (e) => e._tag === "HeadMoved" || e._tag === "SubjectMoved", times: TRIES }));
    if (listed === null) return answer({ waits: true, message: "the founding is kept and not confirmed yet; send the same again" }, 202);
    const said = yield* toBox(box, "POST", text);
    // The box is there. When the line that says so cannot be written now, the alarm writes it.
    if (said.status === 200 && listed.state !== "active") yield* provisioned(box).pipe(Effect.catchCause(() => settings.wakeIn(settings.soonMillis)));
    return new Response(said.text, { status: said.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  });

  /** Hears of every change of an account's passkeys, from the first on, and takes those it did not have. Each proves itself, so it
   *  is worth the same whoever brings it, and one that was said already changes nothing. */
  const passkeys = Effect.fn("hosted/platform.passkeys")(function* (account: string, text: string) {
    const said = Option.getOrNull(readChanges(text));
    if (said === null) return refusal("malformed", "the changes of an account's passkeys are what its passkeys answered");
    if (!(yield* life.begun)) return answer({ told: 0 });
    const { host, timeline, over, made: { at } } = yield* life.wake;
    return yield* Effect.gen(function* () {
      const { seq } = yield* timeline.head, { value, seen } = yield* over(at<Owner>("account", account));
      // Before its space is founded an account has nothing here to protect, and the space's own act brings its passkeys.
      if (value === null) return answer({ told: 0 });
      const { told = 0 } = value, counts = new Set(value.passkeys ?? [value.passkey]), removed = new Set(value.removed);
      if (said.changes.length <= told) return answer({ told });
      for (const { by, statement, assertion } of said.changes.slice(told)) {
        const id = keyIdOf(statement.passkey), adds = statement.does === "adds";
        const no = !counts.has(keyIdOf(by)) ? "that passkey is none of this account's" : notApproved(settings.site, by, statement, assertion);
        if (no !== null) return yield* new Refused({ rule: "approval", message: no });
        if (adds ? counts.has(id) || removed.has(id) : !counts.has(id) || counts.size === 1) return yield* new Refused({ rule: "approval", message: "that passkey cannot be added or removed" });
        if (adds) counts.add(id); else { counts.delete(id); removed.add(id); }
      }
      const kept = yield* host.send(yield* over(lineOf(`passkeys-${account}-${said.changes.length}`, { actor: "door", entryclass: "observation", time: nowIso() }, [
        { node: `account/${account}`, event: "amend", seen, set: { passkeys: [...counts], removed: [...removed], told: said.changes.length } },
      ])), seq);
      return kept._tag === "Kept" ? answer({ waits: true, message: "the change is kept and not confirmed yet; send the same again" }, 202) : answer({ told: said.changes.length });
    }).pipe(Effect.retry({ while: (e) => e._tag === "HeadMoved" || e._tag === "SubjectMoved", times: TRIES }));
  });

  const own = Effect.fn("hosted/platform.own")(function* (account: string) {
    if (!(yield* life.begun)) return answer({ space: null });
    const { over, made: { at } } = yield* life.wake, owner = (yield* over(at<Owner>("account", account))).value;
    const space = owner === null ? null : (yield* over(at<Listed>("box", owner.space))).value;
    return answer({ space: space === null ? null : { box: space.id, person: space.person, state: space.state } satisfies OwnSpace });
  });

  const route = Effect.fnUntraced(function* (request: Request) {
    const [, of, id = "", path] = new URL(request.url).pathname.split("/"), account = request.headers.get(ACCOUNT);
    const body = Effect.tryPromise({ try: () => request.text(), catch: (cause) => new StoreFailed({ op: "read the request", cause }) });
    if (request.method === "GET" && of === "accounts") return yield* own(id);
    if (request.method === "POST" && of === "accounts" && path === "passkeys") return yield* passkeys(id, yield* body);
    if (request.method !== "POST" || of !== "b" || path !== FOUND || account === null || regionOf(id) === null) return refusal("no-such-path", "there is nothing here");
    return yield* found(id, account, yield* body);
  });

  return {
    serve: (request) => answered(PLATFORM, route(request)),
    tick: Effect.gen(function* () {
      if (!(yield* life.begun)) return null;
      const { host, made: { waiting } } = yield* life.wake;
      yield* host.ship;
      let next: number | null = null;
      for (const [box, asked] of waiting) {
        if (asked >= ASKS) continue;
        const said = yield* toBox(box, "GET");
        if (said.status === 200 && (JSON.parse(said.text) as { founded?: boolean }).founded === true) { yield* provisioned(box); continue; }
        waiting.set(box, asked + 1);
        next = Math.min(next ?? HOUR, settings.againMillis * 2 ** asked, HOUR);
      }
      return next;
    }).pipe(
      Effect.catchCause((cause) => {
        const stopped = Option.getOrNull(Cause.findErrorOption(cause)) instanceof HostStopped;
        return Effect.as(Effect.logWarning("the platform's object could not catch up", Cause.pretty(cause)), stopped ? HOUR : settings.againMillis);
      }),
      Effect.flatMap((wait) => (wait === null ? Effect.void : settings.wakeIn(wait)))),
  };
}));
