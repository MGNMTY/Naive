// The door over HTTP, for a client in any language: `POST /act` takes one signed envelope, and `GET /look` a signed
// read. It judges nothing. The kernel's door judges the act, and who signed the read says what is shown.
// `answers` is a function from a request to a response, so any host that speaks the web's own types can serve it.
// `serve` listens with it on this machine.

import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { Readable } from "node:stream";
import { Cause, Clock, Data, Effect, FiberSet, Schema, Stream } from "effect";
import { acceptSignature, askedIn, readBase } from "../client/read.ts";
import { Unsigned } from "../door/index.ts";
import { IoError } from "../ports/errors.ts";
import { Envelope } from "../ports/timeline.ts";
import type { Running } from "./start.ts";

/** What the caller sent is not what this door takes. */
class Unasked extends Data.TaggedError("Unasked")<{ readonly status: 400 | 404 | 405 | 413; readonly why: string }> {}

/** One status for each way an act or a read fails, so a new one does not compile without. 409: read again and sign again. 503: the same again later. */
const STATUS = {
  Unsigned: 401, KeyInactive: 403, Refused: 422, SubjectMoved: 409, IdReused: 409, DraftAnswered: 409, TooEarly: 409, Stopped: 503,
  // What follows is the host's trouble. The caller is told that and nothing of what broke.
  StoreFailed: 503, HeadMoved: 503, ChainBroken: 500, Unreadable: 500, ProgramMissing: 500,
} as const;
type Fails = Effect.Error<ReturnType<Running["act"]>> | Effect.Error<ReturnType<Running["look"]>>;
const statusOf = (e: Fails): number => {
  const status: { readonly [T in Fails["_tag"]]: number } = STATUS;
  return e._tag === "Refused" && e.rule === "rate-limited" ? 429 : e._tag === "Refused" && e.rule === "too-large" ? 413 : status[e._tag];
};
const HEADERS = { "content-type": "application/json", "cache-control": "no-store" };
const say = (status: number, body: object, more: Record<string, string> = {}): Response => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...more } });
/** A tagged error as its fields and its message, which JSON leaves out of an Error. */
const told = (e: { readonly _tag: string; readonly message?: string }): object => ({ ...e, _tag: e._tag, ...(e.message ? { message: e.message } : {}) });

/** The body, read no further than the limit, whatever its length header says. */
const textOf = Effect.fnUntraced(function* (body: ReadableStream<Uint8Array>, most: number) {
  const parts: Uint8Array[] = [];
  let size = 0;
  yield* Stream.runForEach(Stream.fromReadableStream({ evaluate: () => body, onError: () => new Unasked({ status: 400, why: "the body was cut off" }) }), (part) => {
    parts.push(part);
    return (size += part.byteLength) > most ? Effect.fail(new Unasked({ status: 413, why: `the body is over ${most} bytes` })) : Effect.void;
  });
  return Buffer.concat(parts).toString("utf8");
});
const envelopeIn = Schema.decodeUnknownEffect(Schema.fromJsonString(Envelope), { onExcessProperty: "error" });
/** How long a signed read holds, either way, for clocks that differ. */
const SECONDS = 60;
const ASKS = new Set(["kind", "known", "on"]);

const acts = Effect.fnUntraced(function* (m: Running, req: Request) {
  if (!req.body) return yield* new Unasked({ status: 400, why: "it carries no envelope" });
  const envelope = yield* envelopeIn(yield* textOf(req.body, m.envelopeBytes)).pipe(Effect.catchTag("SchemaError", (e) => Effect.fail(new Unasked({ status: 400, why: `it is not an envelope: ${e.message}` }))));
  return say(200, yield* m.act(envelope));
});
const reads = Effect.fnUntraced(function* (m: Running, req: Request, { pathname, search, searchParams }: URL) {
  const asked = askedIn(m.source, req.headers.get("signature-input"), req.headers.get("signature"));
  if (!asked) return yield* new Unsigned({ actor: "", why: "a read is signed, in the form accept-signature gives" });
  const reader = m.whose({ actor: asked.actor, bytes: readBase(pathname, search, asked.params), signature: asked.signature });
  if (!reader) return yield* new Unsigned({ actor: asked.actor, why: `the signature is not ${asked.actor}'s` });
  if (Math.abs((yield* Clock.currentTimeMillis) / 1000 - asked.created) > SECONDS) return yield* new Unsigned({ actor: asked.actor, why: `it was signed more than ${SECONDS} seconds from now` });
  const known = searchParams.get("known"), on = searchParams.get("on"), kinds = searchParams.getAll("kind"), odd = [...searchParams.keys()].find((k) => !ASKS.has(k)) ?? kinds.find((k) => !m.kinds.includes(k));
  if (odd !== undefined) return yield* new Unasked({ status: 400, why: `nothing here is called ${odd}` });
  const view = yield* m.look(reader, { ...(known === null ? {} : { known }), ...(on === null ? {} : { on }) });
  return say(200, { seq: view.seq, waiting: view.waiting, nodes: (kinds.length ? [...new Set(kinds)] : m.kinds).flatMap(view.nodes) });
});
type Door = (m: Running, req: Request, url: URL) => Effect.Effect<Response, Fails | Unasked>;
const DOORS: Readonly<Record<string, { readonly method: string; readonly does: Door }>> = { "/act": { method: "POST", does: acts }, "/look": { method: "GET", does: reads } };

/** The answer to one request. Everything that can go wrong is an answer too, so this never fails. */
export const answers = (m: Running) => Effect.fn("kernel/http")(function* (req: Request) {
  const url = new URL(req.url), door = Object.hasOwn(DOORS, url.pathname) ? DOORS[url.pathname]! : null;
  if (!door) return say(404, told(new Unasked({ status: 404, why: "there is /act and /look" })));
  if (req.method !== door.method) return say(405, told(new Unasked({ status: 405, why: `${url.pathname} takes ${door.method}` })), { allow: door.method });
  return yield* door.does(m, req, url);
}, Effect.catch((e) => {
  if (e._tag === "Unasked") return Effect.succeed(say(e.status, told(e)));
  const status = statusOf(e);
  if (status === 401) return Effect.succeed(say(401, told(e), { "www-authenticate": "Signature", "accept-signature": acceptSignature(m.source) }));
  return status < 500 ? Effect.succeed(say(status, told(e))) : Effect.as(e._tag === "Stopped" ? Effect.void : Effect.logError("the door over HTTP could not answer", e), say(status, { _tag: e._tag }));
}), Effect.catchDefect((d) => Effect.as(Effect.logError("the door over HTTP broke", Cause.die(d)), say(500, { _tag: "Broke" }))));

const requestOf = (req: IncomingMessage): Request => {
  const headers = new Headers(), withBody = req.method !== "GET" && req.method !== "HEAD";
  for (const [name, value] of Object.entries(req.headers)) for (const v of [value ?? []].flat()) headers.append(name, v);
  // Whatever name the client called this machine by is its own word, so nothing here reads one.
  return new Request(new URL(`http://door${req.url ?? "/"}`), { method: req.method ?? "GET", headers, ...(withBody ? { body: Readable.toWeb(req) as ReadableStream<Uint8Array>, duplex: "half" } : {}) });
};
export interface Listen { /** 0, or left out, for any free one. */ readonly port?: number; /** Left out, only this machine reaches it. */ readonly hostname?: string }
/** Serves a running application over HTTP until the scope closes, and gives the address it listens on. */
export const serve = Effect.fn("kernel/serve")(function* (m: Running, { port = 0, hostname = "127.0.0.1" }: Listen = {}) {
  const run = yield* FiberSet.makeRuntime(), answer = answers(m);
  const reply = Effect.fnUntraced(function* (req: IncomingMessage, res: ServerResponse) {
    const request = yield* Effect.try({ try: () => requestOf(req), catch: () => null }).pipe(Effect.orElseSucceed(() => null));
    const said = request ? yield* answer(request) : say(400, { _tag: "Unasked", status: 400, why: "it is not a request" }), text = yield* Effect.promise(() => said.text());
    // A caller that sent too much is cut off after its answer, not read to its end.
    yield* Effect.sync(() => { res.writeHead(said.status, { ...Object.fromEntries(said.headers), ...(req.complete ? {} : { connection: "close" }) }).end(text); });
  });
  const server = yield* Effect.acquireRelease(Effect.callback<Server, IoError>((resume) => {
    const s = createServer((req, res) => { run(reply(req, res)); });
    s.once("error", (cause) => { resume(Effect.fail(new IoError({ op: "listen on", path: `${hostname}:${port}`, cause }))); });
    s.listen(port, hostname, () => { resume(Effect.succeed(s)); });
  }), (s) => Effect.callback<void>((resume) => { s.close(() => { resume(Effect.void); }); s.closeAllConnections(); }));
  const at = server.address() as AddressInfo;
  return `http://${at.family === "IPv6" ? `[${at.address}]` : at.address}:${at.port}`;
});
