// What a person does in their boxes from this command line. Every act and every read is signed here, with the key this device
// holds, and the box checks it. The platform in front passes it on and could not have made it.
import { Effect, Option, Redacted, Schema } from "effect";
import type { Envelope } from "../../../../kernel/src/ports/timeline.ts";
import { HttpClient, HttpClientRequest } from "effect/http";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { keyIdOf } from "../../core/signing.ts";
import { nowIso } from "../../platform/clock.ts";
import { addsOne, type Asked, changePasskeys, endKeys, openBox, type PasskeyChange, readHeaders, signedAct, type Signer } from "../hosted/acts.ts";
import type { Device } from "./session.ts";
import { PersonsTerminal } from "./terminal.ts";

/** This device as one person: what it signs with, where it sends, and how the person's passkeys changed since their first. */
export interface Hand { readonly device: Device; readonly by: Signer; readonly changes: readonly PasskeyChange[] }
export const handOf = (device: Device, person: string, changes: readonly PasskeyChange[]): Hand => ({ device, changes, by: { person, publicKey: device.public_key, privateKeyPem: Redacted.value(device.private_key) } });

/** A record as a box gives it, with the sequence that a change of it must name. */
const RecordRead = Schema.Struct({ record: Schema.Struct({ id: Schema.String, value: Schema.Record(Schema.String, Schema.Unknown), seen: Schema.Number }) });
export type RecordRead = typeof RecordRead.Type["record"];
const RefusedBody = Schema.Struct({ refused: Schema.String, message: Schema.String });

/** What a box said to one request. */
interface Told { readonly status: number; readonly body: unknown }
/** How often a request is sent again when the box says "not now", with a pause that doubles: about 25 seconds in all. */
const SENDS = 8;
const FIRST_PAUSE = 200;
const SAYS_SO = 3;
const pause = Effect.fnUntraced(function* (n: number) {
  if (n === SAYS_SO) yield* (yield* PersonsTerminal).say("Naive is slow to answer just now. Still trying.");
  yield* Effect.sleep(FIRST_PAUSE * 2 ** Math.min(n, 6));
});

const unreachable = () => new CannotRun({ message: "the Naive platform could not be reached. Check your connection and run the command again: it goes on where you stopped." });
const call = Effect.fnUntraced(function* ({ device }: Hand, method: "GET" | "POST", path: string, headers: Readonly<Record<string, string>>, body?: string) {
  const at = `${device.platform}${path}`, base = method === "GET" ? HttpClientRequest.get(at) : HttpClientRequest.post(at);
  const request = base.pipe(HttpClientRequest.bearerToken(device.session), HttpClientRequest.setHeaders(headers), (r) => (body === undefined ? r : HttpClientRequest.bodyText(r, body, "application/json")));
  const http = yield* HttpClient.HttpClient, response = yield* http.execute(request);
  return { status: response.status, body: yield* response.json };
}, Effect.mapError(unreachable));

const refusedBy = (body: unknown): Refused => {
  const said = Option.getOrElse(Schema.decodeUnknownOption(RefusedBody)(body), () => ({ refused: "platform", message: "the Naive platform gave an answer this command line does not read" }));
  return new Refused({ rule: said.refused, message: said.message });
};

const answered = ({ status }: Told): boolean => status !== 202 && status !== 503;
/** Asks again for as long as the box says "not now" or nobody answers, and gives what was said last. */
const persists = Effect.fnUntraced(function* (ask: ReturnType<typeof call>) {
  for (let n = 0; ; n++) {
    const said = yield* ask.pipe(Effect.catch((e) => (n < SENDS ? Effect.succeed<Told>({ status: 503, body: null }) : Effect.fail(e))));
    if (answered(said) || n === SENDS) return said;
    yield* pause(n);
  }
});

/** Sends one signed act until the box says it is kept for good, or refuses it. The same act sent twice counts once. */
export const sends = Effect.fn("naive/sign-up.sends")(function* (hand: Hand, box: string, act: Envelope, to: "acts" | "found" = "acts") {
  const said = yield* persists(call(hand, "POST", `/b/${box}/${to}`, {}, JSON.stringify(act)));
  if (said.status === 200) return;
  if (answered(said)) return yield* refusedBy(said.body);
  return yield* new CannotRun({ message: "Naive could not store that just now. Nothing is lost: run the command again and it goes on where you stopped." });
});

const NOT_THERE = ["no-such-record", "no-such-business"];
/** One read, signed. A box this device was never in is opened first, with what the passkey answered about its key. */
const gets = Effect.fnUntraced(function* (hand: Hand, box: string, path: string): Effect.fn.Return<Told, Refused | CannotRun, HttpClient.HttpClient | PersonsTerminal> {
  const get = persists(Effect.suspend(() => call(hand, "GET", `/b/${box}/${path}`, readHeaders(box, path, hand.by, nowIso()))));
  const said = yield* get;
  if (said.status !== 403) return said;
  // A box that was away may not have heard of the passkey that let this device in. Then it is told the passkeys that came last,
  // and one more each time, until they go back to one it knows. It checks each of them itself.
  const adds = hand.changes.filter(addsOne);
  for (let missed = 0; missed <= adds.length; missed++) {
    const no = yield* sends(hand, box, openBox(box, hand.by, hand.device.approved, nowIso(), adds.slice(adds.length - missed))).pipe(Effect.as(null), Effect.catchTag("Refused", (e) => Effect.succeed(e)));
    if (no === null) return yield* get;
    // Someone who is no founder there is told so, by what the box said first.
    if (no.rule === "unsigned") return said;
    if (no.rule !== "approval" || missed === adds.length) return yield* no;
  }
  return said;
});
const readsOut = Effect.fnUntraced(function* (said: Told) {
  if (said.status === 200) return said.body;
  if (answered(said)) return yield* refusedBy(said.body);
  return yield* new CannotRun({ message: "Naive could not read that just now. Nothing is lost: run the command again and it goes on where you stopped." });
});

/** What a box answers for a type, or for one record of it, whole. */
export const reads = (hand: Hand, box: string, type: string, id?: string) => gets(hand, box, `records/${encodeURIComponent(type)}${id === undefined ? "" : `/${encodeURIComponent(id)}`}`).pipe(Effect.flatMap(readsOut));
/** One record, or none when it or its box is not there. */
export const recordOf = Effect.fn("naive/sign-up.recordOf")(function* (hand: Hand, box: string, type: string, id: string): Effect.fn.Return<Option.Option<RecordRead>, Refused | CannotRun, HttpClient.HttpClient | PersonsTerminal> {
  const body = yield* reads(hand, box, type, id).pipe(Effect.asSome, Effect.catchTag("Refused", (e) => (NOT_THERE.includes(e.rule) ? Effect.succeedNone : Effect.fail(e))));
  if (Option.isNone(body)) return Option.none();
  return Option.some((yield* Schema.decodeUnknownEffect(RecordRead)(body.value).pipe(Effect.mapError(() => refusedBy(null)))).record);
});

/** Changes one record from what it says now. When somebody, or an earlier try of this command, changed it in between, it is read
 *  and changed again. A box shows a change once it is stored for good, so that can take a moment. */
export const changes = Effect.fn("naive/sign-up.changes")(function* (hand: Hand, box: string, type: string, id: string, to: (now: RecordRead["value"]) => Asked["set"]) {
  for (let n = 0; ; n++) {
    const now = yield* recordOf(hand, box, type, id), { value, seen } = Option.getOrElse(now, () => ({ value: {}, seen: 0 }));
    const moved = yield* sends(hand, box, signedAct(box, hand.by, [{ node: `${type}/${id}`, seen, set: to(value) }], nowIso())).pipe(
      Effect.as(false), Effect.catchTag("Refused", (e) => (e.rule === "stale" && n < SENDS ? Effect.succeed(true) : Effect.fail(e))));
    if (!moved) return;
    yield* pause(n);
  }
});

const KeyRow = Schema.Struct({ id: Schema.String, alg: Schema.String, status: Schema.String, holder: Schema.Struct({ id: Schema.String }) });
const KeyList = Schema.Struct({ records: Schema.Array(Schema.Struct({ value: KeyRow })) });
const keysIn = (hand: Hand, box: string) => reads(hand, box, "signing-key").pipe(Effect.flatMap(Schema.decodeUnknownEffect(KeyList)), Effect.map(({ records }) => records.map((r) => r.value)), Effect.catchTag("SchemaError", () => Effect.fail(refusedBy(null))));
/** Tells a box the changes of this person's passkeys it did not hear of, in their order. It checks each by a passkey it has. Gives
 *  the passkeys of this person it holds that the account does not: whoever has a stolen one can let another in at a box alone. */
export const tellsPasskeys = Effect.fn("naive/sign-up.tellsPasskeys")(function* (hand: Hand, box: string) {
  const [oldest] = hand.changes;
  if (oldest === undefined) return [];
  const held = yield* keysIn(hand, box), there = new Map(held.map((k) => [k.id, k.status])), known = new Set([oldest.by, ...hand.changes.map((c) => c.statement.passkey)].map(keyIdOf));
  for (const change of hand.changes) {
    const id = keyIdOf(change.statement.passkey), status = there.get(id);
    if (addsOne(change) ? status !== undefined : status === "revoked") continue;
    const seen = addsOne(change) ? 0 : Option.match(yield* recordOf(hand, box, "signing-key", id), { onNone: () => 0, onSome: (k) => k.seen });
    const act = changePasskeys(box, hand.by, [change], () => seen, nowIso());
    if (act !== null) yield* sends(hand, box, act);
    there.set(id, addsOne(change) ? "active" : "revoked");
  }
  return held.filter((k) => k.alg === "webauthn" && k.status === "active" && k.holder.id === hand.by.person && !known.has(k.id)).map((k) => k.id);
});
/** Ends this device's key in a box, or the key of every device this person has there. The passkey stays: it lets the next one in. */
export const endsKeys = Effect.fn("naive/sign-up.endsKeys")(function* (hand: Hand, box: string, which: "here" | "everywhere") {
  const mine = keyIdOf(hand.by.publicKey);
  const ending = (yield* keysIn(hand, box)).filter((k) => k.alg === "ed25519" && k.status === "active" && k.holder.id === hand.by.person && (which === "everywhere" || k.id === mine));
  const seen = yield* Effect.forEach(ending, ({ id }) => recordOf(hand, box, "signing-key", id).pipe(Effect.map((r) => ({ id, seen: Option.match(r, { onNone: () => 0, onSome: (k) => k.seen }) }))));
  const act = endKeys(box, hand.by, seen, which === "here" ? "signed out on this device" : "signed out everywhere", nowIso());
  if (act !== null) yield* sends(hand, box, act);
});
