// The door of a journal over HTTP, for a client in another language: `POST /act` takes a signed envelope and `GET /`
// gives every node. For this walk only: it listens on this machine and asks no reader who they are.
//   node serve.ts <folder> '{"ada": {"as": "act", "publicKey": "<PEM>"}}'
import { createPublicKey } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { Cause, Effect, Layer } from "effect";
import { act, filesTimeline, localModel, look, NodeFs, type Envelope } from "../../../src/index.ts";
import { NTS } from "./kinds.ts";

const [folder = "", known = "{}"] = process.argv.slice(2);
const model = localModel({
  source: "journal", products: [NTS], timeline: filesTimeline(folder).pipe(Layer.provide(NodeFs)),
  signers: Object.entries(JSON.parse(known) as Record<string, { as: Envelope["entryclass"]; publicKey: string }>).map(([actor, k]) => ({ actor, as: k.as, publicKey: createPublicKey(k.publicKey) })),
});

const body = (req: IncomingMessage) => Effect.tryPromise(async () => { const all: Buffer[] = []; for await (const c of req) all.push(c as Buffer); return JSON.parse(Buffer.concat(all).toString()) as Envelope; });
const answer = Effect.fnUntraced(function* (req: IncomingMessage) {
  // The door reads whether the body is an envelope at all, so nothing here does.
  if (req.method === "POST") return yield* act(yield* body(req));
  const now = yield* look();
  return { seq: now.seq, waiting: now.waiting, nodes: ["entry", "grant", "reading"].flatMap(now.nodes) };
});
const serve = Effect.gen(function* () {
  const run = Effect.runForkWith(yield* Effect.context<Layer.Success<typeof model>>());
  const reply = (res: ServerResponse) => (code: number, said: unknown) => Effect.sync(() => { res.writeHead(code, { "content-type": "application/json" }).end(JSON.stringify(said)); });
  const server = createServer((req, res) => { run(answer(req).pipe(Effect.matchCauseEffect({
    onSuccess: (said) => reply(res)(200, said),
    onFailure: (cause) => { const e = Cause.findErrorOption(cause); return e._tag === "Some" ? reply(res)(422, e.value) : reply(res)(500, { broke: Cause.pretty(cause) }); },
  }))); });
  yield* Effect.callback<void>((resume) => { server.listen(0, "127.0.0.1", () => resume(Effect.void)); });
  console.log((server.address() as AddressInfo).port);
  yield* Effect.never;
});
await Effect.runPromise(serve.pipe(Effect.provide(model)));
