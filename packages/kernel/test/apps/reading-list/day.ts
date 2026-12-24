// A day of the reading list, for the checks that it runs on the runtime (app-test.ts).
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import type { Signer } from "../../../src/index.ts";
import { aDay, says } from "../../../src/start/runs-on-the-runtime.ts";
import { Library, readingList } from "./app.ts";

const pair = generateKeyPairSync("ed25519"), ada: Signer = { actor: "ada", as: "act", key: pair.privateKey }, shelf = new Set<string>();
export default aDay({
  app: readingList,
  signers: [{ actor: "ada", as: "act", publicKey: pair.publicKey }],
  services: Layer.succeed(Library, { reserve: (t) => Effect.sync(() => { shelf.add(t); }), holds: (t) => Effect.sync(() => shelf.has(t)), letGo: (t) => Effect.sync(() => { shelf.delete(t); }) }),
  live: Effect.fnUntraced(function* (list) {
    yield* says(list, ada, "book/1", "want", { title: "Middlemarch" });
    yield* says(list, ada, "book/2", "want", { title: "Beloved" });
    yield* says(list, ada, "book/1", "finish");
  }),
});
