// The door over HTTP judges nothing itself: it takes one signed envelope or one signed read, no larger than the limit,
// and answers with the kernel's own word under a status any client knows.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { connect } from "node:net";
import { test } from "node:test";
import { Effect, Exit, Layer, Scope } from "effect";
import { TestClock } from "effect/testing";
import { answers, app, memory, none, product, serve, sign, signRead, start, type Audience, type FieldPath, type KindId, type NodeKind, type Signer } from "./index.ts";

const pairs = { ada: generateKeyPairSync("ed25519"), ben: generateKeyPairSync("ed25519") }, stranger = generateKeyPairSync("ed25519").privateKey;
const ada: Signer = { actor: "ada", as: "act", key: pairs.ada.privateKey }, ben: Signer = { actor: "ben", as: "act", key: pairs.ben.privateKey };
type Note = NodeKind<"absent" | "kept", { readonly owner?: string; readonly words?: string }, { keep: { words: string } }>;
const MINE: Audience = { who: "party", field: "owner" as FieldPath };
const note: Note = {
  id: "note" as KindId, source: "events", visibility: { node: MINE, history: MINE }, effects: none("no-outside-world"),
  states: { absent: { stage: "absent" }, kept: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { keep: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person keeps a note", parse: (raw) => (typeof (raw as { words?: unknown }).words === "string" ? { ok: true, value: raw as { words: string } } : { ok: false, why: "a note has words" }) } },
  moves: [{ from: "absent", on: "keep", to: "kept" }],
  reduce: (_, e, __, { by }) => ({ owner: by.id, words: e.payload.words }),
};
const LIMIT = 4_000, notes = app({ products: [product("notes", [note])] });
const host = memory({ source: "notes", signers: Object.entries(pairs).map(([actor, k]) => ({ actor, as: "act" as const, publicKey: k.publicKey })), limits: { perSigner: { lines: 3, windowSeconds: 60 }, envelopeBytes: LIMIT } });
const keeps = (who: Signer, id: string, words: unknown = "milk", seen = 0) => sign(who, { source: "notes", events: [{ node: `note/${id}`, event: "keep", set: { words }, seen }] });

test("every answer of the door, under its status", () => Effect.runPromise(Effect.scoped(Effect.gen(function* () {
  yield* TestClock.setTime(Date.parse("2027-01-01T00:00:00.000Z"));
  const scope = yield* Scope.make(), m = yield* start(notes, host).pipe(Scope.provide(scope)), answer = answers(m);
  const ask = Effect.fnUntraced(function* (path: string, init?: RequestInit) { const r = yield* answer(new Request(`http://door${path}`, init)); return { status: r.status, headers: r.headers, body: (yield* Effect.promise(() => r.json())) as Record<string, unknown> }; });
  const post = (body: unknown) => ask("/act", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
  const is = ({ status, body }: Effect.Success<ReturnType<typeof ask>>) => `${status} ${String(body["_tag"] ?? "")}${body["rule"] ? ` ${String(body["rule"])}` : ""}`;
  const read = Effect.fnUntraced(function* (who: Signer, what?: Parameters<typeof signRead>[2], change: (it: { path: string; headers: Record<string, string> }) => { path: string; headers: Record<string, string> } = (x) => x) { const { path, headers } = change(yield* signRead(who, "notes", what)); return yield* ask(path, { headers }); });

  // An act.
  const kept = yield* keeps(ada, "1"), first = yield* post(kept);
  assert.equal(first.status, 200);
  assert.deepEqual((yield* post(kept)).body, first.body, "sent again, it is answered and not done twice");
  assert.equal(is(yield* post({ ...kept, signature: (yield* keeps(ada, "x")).signature })), "401 Unsigned", "a signature of another envelope");
  assert.equal(is(yield* post(yield* keeps({ ...ada, key: stranger }, "2"))), "401 Unsigned", "a stranger with ada's name");
  assert.equal(is(yield* post(yield* keeps(ada, "1", "bread"))), "409 SubjectMoved", "an act on what has moved since");
  assert.equal(is(yield* post(yield* keeps(ada, "1", "bread", 1))), "422 Refused no-row", "a move the kind has not");
  for (const [bad, why] of [["{", /not an envelope/], ["", /carries no envelope|not an envelope/], [{ ...kept, extra: 1 }, /not an envelope/]] as const) {
    const said = yield* post(bad);
    assert.equal(is(said), "400 Unasked");
    assert.match(String(said.body["why"]), why);
  }
  assert.equal(is(yield* post(" ".repeat(LIMIT + 1))), "413 Unasked", "more than the door reads");
  const seq = m.look().pipe(Effect.map((v) => v.seq));
  assert.equal(yield* seq, 1, "and none of those left a line");

  // A read.
  const mine = yield* read(ada);
  assert.deepEqual([mine.status, (mine.body["nodes"] as { id: string }[]).map((n) => n.id)], [200, ["note/1"]]);
  assert.deepEqual((yield* read(ben)).body["nodes"], [], "ben is shown nothing of hers");
  const none_ = yield* ask("/look");
  assert.deepEqual([is(none_), none_.headers.get("www-authenticate")], ["401 Unsigned", "Signature"]);
  assert.match(none_.headers.get("accept-signature") ?? "", /tag="kernel\/read\/notes"/);
  assert.equal(is(yield* read({ ...ada, key: stranger })), "401 Unsigned", "a stranger with ada's name");
  assert.equal(is(yield* read(ada, {}, (r) => ({ ...r, path: "/look?kind=note" }))), "401 Unsigned", "one question's signature on another");
  const other = yield* signRead(ada, "elsewhere");
  assert.equal(is(yield* ask(other.path, { headers: other.headers })), "401 Unsigned", "a read signed for another model");
  const old = yield* signRead(ada, "notes");
  yield* TestClock.adjust("61 seconds");
  assert.equal(is(yield* ask(old.path, { headers: old.headers })), "401 Unsigned", "one signed more than a minute ago");
  assert.equal(is(yield* read(ada, { kinds: ["nothing"] })), "400 Unasked", "a kind there is not");
  assert.equal((yield* read(ada, { kinds: ["note"] })).status, 200);

  // The rest.
  assert.equal(is(yield* ask("/")), "404 Unasked");
  assert.equal(is(yield* ask("/constructor")), "404 Unasked");
  const wrong = yield* ask("/act");
  assert.deepEqual([is(wrong), wrong.headers.get("allow")], ["405 Unasked", "POST"]);
  for (const id of ["a", "b", "c"]) assert.equal((yield* post(yield* keeps(ben, id))).status, 200);
  assert.equal(is(yield* post(yield* keeps(ben, "d"))), "429 Refused rate-limited");
  const next = yield* keeps(ada, "9"), later = yield* signRead(ada, "notes");
  yield* Scope.close(scope, Exit.void);
  assert.equal(is(yield* post(next)), "503 Stopped");
  assert.equal(is(yield* ask(later.path, { headers: later.headers })), "503 Stopped");
})).pipe(Effect.provide(TestClock.layer()))));

test("a caller that sends without end is answered and cut off, and the others are served", { timeout: 20_000 }, () => Effect.runPromise(Effect.scoped(Effect.gen(function* () {
  const m = yield* start(notes, host), url = yield* serve(m), { port } = new URL(url);
  const said = yield* Effect.callback<{ readonly text: string; readonly sent: number }>((resume) => {
    let text = "", sent = 0, more: NodeJS.Timeout | undefined;
    const s = connect(Number(port), "127.0.0.1", () => { s.write("POST /act HTTP/1.1\r\nhost: x\r\ntransfer-encoding: chunked\r\n\r\n"); more = setInterval(() => { sent += 1_000; s.write(`3e8\r\n${"x".repeat(1_000)}\r\n`); }, 1); });
    s.on("data", (d) => { text += String(d); }).on("error", () => {}).on("close", () => { clearInterval(more); resume(Effect.succeed({ text, sent })); });
  });
  assert.match(said.text, /^HTTP\/1\.1 413 /);
  assert.ok(said.sent < 1_000_000, `it was cut off after ${said.sent} bytes`);
  const { path, headers } = yield* signRead(ada, "notes");
  assert.equal((yield* Effect.promise(() => fetch(url + path, { headers }))).status, 200);
}))));
