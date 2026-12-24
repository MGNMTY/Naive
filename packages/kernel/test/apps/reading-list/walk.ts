// The other side: the host starts the application, and then it is used, once in this process and once over HTTP.
//   node packages/kernel/test/apps/reading-list/walk.ts
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { folder, serve, sign, signRead, start, type Signer } from "../../../src/index.ts";
import { Library, readingList } from "./app.ts";

const pair = generateKeyPairSync("ed25519"), ada: Signer = { actor: "ada", as: "act", key: pair.privateKey };
const home = mkdtempSync(join(tmpdir(), "reading-list-")), dir = join(home, "model"), keys = join(home, "keys");
/** The library, here a list. A real host puts the library's own API behind the same three functions. */
const shelf: string[] = [];
const library = Layer.succeed(Library, { reserve: (t) => Effect.sync(() => { shelf.push(t); }), holds: (t) => Effect.sync(() => shelf.includes(t)), letGo: (t) => Effect.sync(() => { shelf.splice(shelf.indexOf(t), 1); }) });

const walk = Effect.gen(function* () {
  // Start. One call: the application, and the host it runs on.
  const list = yield* start(readingList, folder({ source: "home", dir, keys, signers: [{ actor: "ada", as: "act", publicKey: pair.publicKey }], services: library }));

  // Act. Ada signs what she wants, and the door answers with the line it wrote and a receipt.
  const want = yield* sign(ada, { source: "home", events: [{ node: "book/1", event: "want", set: { title: "Middlemarch" } }] });
  const answer = yield* list.act(want);
  assert.equal(answer.outcome._tag, "moved");

  // Look. What stands now, as ada may see it. `seen` goes back with her next act, so one signed on an old read is sent back.
  const book = (yield* list.look(ada)).node("book/1");
  assert.deepEqual([book?.s, book?.data], ["wanted", { title: "Middlemarch" }]);

  // The same over HTTP, from any language that can sign: an envelope to /act, and a signed read of /look.
  const url = yield* serve(list), send = (path: string, init?: RequestInit) => Effect.promise(() => fetch(url + path, init).then(async (r) => [r.status, await r.json()] as const));
  const finish = yield* sign(ada, { source: "home", events: [{ node: "book/1", event: "finish", seen: book!.seen }] });
  assert.equal((yield* send("/act", { method: "POST", body: JSON.stringify(finish) }))[0], 200);
  const { path, headers } = yield* signRead(ada, "home", { kinds: ["book"] });
  const [status, now] = yield* send(path, { headers });
  assert.deepEqual([status, (now as { nodes: { s: string }[] }).nodes.map((n) => n.s)], [200, ["read"]]);
  assert.equal((yield* send("/look"))[0], 401);

  // The program ran and the page was written beside all this, so the walk waits for them.
  const page = () => { try { return readFileSync(join(dir, "pages/list/list.md"), "utf8"); } catch { return ""; } };
  yield* Effect.sleep("10 millis").pipe(Effect.repeat({ until: () => shelf.length > 0 && page().includes("[x]"), times: 300 }));
  assert.deepEqual([shelf, page()], [["Middlemarch"], "# To read\n- [x] Middlemarch\n"]);
  console.log(page());
});
await Effect.runPromise(Effect.scoped(walk)).finally(() => { rmSync(home, { recursive: true }); });
