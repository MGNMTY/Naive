// A day of the reading list, for the checks that it runs on the runtime (app-test.ts).
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { sign, type Running } from "../../../src/index.ts";
import { aDay } from "../../../src/start/runs-on-the-runtime.ts";
import { Library, readingList } from "./app.ts";

const pair = generateKeyPairSync("ed25519"), shelf = new Set<string>();
const says = Effect.fnUntraced(function* (list: Running, book: string, event: string, set = {}) {
  const seen = (yield* list.look()).node(book)?.seen ?? 0;
  yield* list.act(yield* sign({ actor: "ada", as: "act", key: pair.privateKey }, { source: list.source, events: [{ node: book, event, set, seen }] }));
});
export default aDay({
  app: readingList,
  signers: [{ actor: "ada", as: "act", publicKey: pair.publicKey }],
  services: Layer.succeed(Library, { reserve: (t) => Effect.sync(() => { shelf.add(t); }), holds: (t) => Effect.sync(() => shelf.has(t)), letGo: (t) => Effect.sync(() => { shelf.delete(t); }) }),
  live: Effect.fnUntraced(function* (list) {
    yield* says(list, "book/1", "want", { title: "Middlemarch" });
    yield* says(list, "book/2", "want", { title: "Beloved" });
    yield* says(list, "book/1", "finish");
  }),
});
