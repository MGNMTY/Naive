// A process that runs the journal over a folder and serves it over HTTP on this machine, for a client in another language.
// It prints one line: where it listens, and the public half of the key it signs receipts with.
//   node serve.ts <folder for the model> <folder for the keys> '{"ada": {"as": "act", "publicKey": "<PEM>"}}'
import { createPublicKey } from "node:crypto";
import { Console, Effect } from "effect";
import { folder, serve, start, type Envelope } from "../../../src/index.ts";
import { journal } from "./app.ts";

const [dir = "", keys = "", known = "{}"] = process.argv.slice(2);
const signers = Object.entries(JSON.parse(known) as Record<string, { as: Envelope["entryclass"]; publicKey: string }>).map(([actor, k]) => ({ actor, as: k.as, publicKey: createPublicKey(k.publicKey) }));
await Effect.runPromise(Effect.scoped(Effect.gen(function* () {
  const running = yield* start(journal, folder({ source: "journal", dir, keys, signers }));
  yield* Console.log(JSON.stringify({ url: yield* serve(running), receipts: running.receiptKey.export({ type: "spki", format: "pem" }) }));
  yield* Effect.never;
})));
