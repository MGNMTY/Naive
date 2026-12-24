// Ada is erased from the journal: her words are in no read, no file and no copy, and everything else still proves true.
//
//   node packages/kernel/test/apps/journal/erasure-test.ts
//
// The lines and the keys are real files, and each restart opens them again. Simulated: everyone's signing keys, and the
// post office, which a program here asks to carry a letter.
import assert from "node:assert/strict";
import { createSecretKey, generateKeyPairSync, sign as signature, verify } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { Deferred, Effect, Layer } from "effect";
import * as kernel from "../../../src/index.ts";
import { auditHolds, checkpointOf, proveExtends, signCheckpoint } from "../../../src/ports/timeline-proofs.ts";
import { signedBytes, StoreFailed } from "../../../src/ports/timeline.ts";
import { keptParts, openParts, unsealPart } from "../../../src/reads/index.ts";
import { NTS } from "./kinds.ts";

const { act, admit, filesKeyring, filesTimeline, localModel, look, NodeFs, none, NotDone, perform, program, provesKept, receiptKey, sign, Timeline } = kernel;
const path = (p: string) => p as kernel.FieldPath;
const person = <P,>(parse: kernel.EventSpec<P>["parse"]): kernel.EventSpec<P> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person says so", parse });
const asIs = <P,>() => (raw: unknown): kernel.Parsed<P> => ({ ok: true, value: raw as P });

/** A letter the kernel posts. Its reducer breaks on a letter with no words, as many would, and its `parse` lets none in. */
const Post = program("post/Post");
const letter: kernel.NodeKind<"absent" | "sent", { readonly owner?: string; readonly shout?: string }, { send: { owner: string; words: string } }> = {
  id: "letter" as kernel.KindId, source: "events", about: { person: path("owner") }, visibility: { node: { who: "party", field: path("owner") }, history: { who: "party", field: path("owner") } },
  states: { absent: { stage: "absent" }, sent: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { send: person((raw) => (typeof (raw as { words?: unknown }).words === "string" ? { ok: true, value: raw as { owner: string; words: string } } : { ok: false, why: "a letter has words" })) }, moves: [{ from: "absent", on: "send", to: "sent" }],
  reduce: (_, e) => ({ owner: e.payload.owner, shout: e.payload.words.toUpperCase() }),
  effects: [{ on: "send", program: Post, bound: { seconds: 30 }, undo: "reversible", approval: "none" }],
};
/** What a business keeps of a client, who may be no user of it. Any person there writes it and anyone reads it. */
const client: kernel.NodeKind<"absent" | "open" | "closed", { readonly who?: string; readonly note?: string; readonly closed?: true }, { open: { who?: string; note?: string }; close: object }> = {
  id: "client" as kernel.KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), about: { person: path("who") },
  states: { absent: { stage: "absent" }, open: { stage: "open" }, closed: { stage: "done", absorbing: true } }, initial: { s: "absent", data: {} },
  events: { open: person(asIs()), close: person(asIs()) }, moves: [{ from: "absent", on: "open", to: "open" }, { from: "open", on: "close", to: "closed" }],
  reduce: (data, e) => (e.kind === "open" ? e.payload : { ...data, closed: true }),
};
/** Cy looks after everybody's data, so this product lets him erase others. */
const POST: kernel.Product = { product: "post", words: [], kinds: [letter, client] as unknown as readonly kernel.AnyKind[], holds: (right, actor) => right === kernel.ERASES_OTHERS && actor.id === "cy" };

const as = { ada: "act", ben: "act", cy: "act", reader: "draft" } as const, keys = new Map(Object.keys(as).map((n) => [n, generateKeyPairSync("ed25519")]));
type Who = keyof typeof as;
const operator = generateKeyPairSync("ed25519").privateKey;
const signer = (actor: Who, key = keys.get(actor)!.privateKey): kernel.Signer => ({ actor, as: as[actor], key });
const root = mkdtempSync(join(tmpdir(), "erased-"));
after(() => rmSync(root, { recursive: true }));
let n = 0;
interface Place { readonly lines: string; readonly keys: string; readonly pages: string }
const place = (): Place => { const at = join(root, `${++n}`); return { lines: join(at, "lines"), keys: join(at, "keys"), pages: join(at, "pages") }; };
/** A page of every entry, which ada reads. */
const ENTRIES: kernel.Projection = { name: "entries", reader: { actor: "ada", as: "act" }, show: (v) => Object.fromEntries(v.nodes("entry").map((n) => [n.id, String(n.data["parts"])])) };

/** What the post office does with a letter. By default it sends it back, and says what was in it. */
interface Office { asked: number; readonly carries: Effect.Effect<void, InstanceType<typeof NotDone>> }
const office = (carries: Office["carries"] = Effect.fail(new NotDone({ why: "sent back: I MISSED MY SISTER" }))): Office => ({ asked: 0, carries });
/** The journal over its two folders. Opened again, it is the same journal after a restart. */
const opened = (at: Place, post = office(), over: (k: kernel.Keyring) => kernel.Keyring = (k) => k, pages?: { readonly over: (p: typeof kernel.Projector.Service) => typeof kernel.Projector.Service }) => localModel({
  ...(pages ? { pages: { show: [ENTRIES], in: Layer.effect(kernel.Projector, Effect.map(kernel.Projector, pages.over)).pipe(Layer.provide(kernel.filesProjector(at.pages)), Layer.provide(NodeFs)) } } : {}),
  source: "journal", products: [NTS, POST], receipts: operator,
  signers: Object.entries(as).map(([actor, cls]) => ({ actor, as: cls, publicKey: keys.get(actor)!.publicKey })),
  timeline: filesTimeline(at.lines).pipe(Layer.provide(NodeFs)), keys: filesKeyring(at.keys).pipe(Effect.map(over), Effect.provide(NodeFs)),
  programs: perform(Post, (_, step) => step({ name: "post", run: Effect.suspend(() => { post.asked++; return post.carries; }), happened: Effect.succeed(false), undo: "stays" })),
});
const running = <A, E>(model: ReturnType<typeof opened>, body: Effect.Effect<A, E, Layer.Success<ReturnType<typeof opened>>>) => Effect.runPromise(body.pipe(Effect.provide(model)));

type Set = Readonly<Record<string, unknown>>;
const linesNow = Effect.gen(function* () { return yield* (yield* Timeline).read(0); });
const seenOf = (node: string) => Effect.map(linesNow, (all) => all.findLast((l) => l.nodeSeqs[node] !== undefined)?.nodeSeqs[node] ?? 0);
/** Signed on the node as it stands. */
const signed = Effect.fnUntraced(function* (who: Who, node: string, event: string, set: Set = {}, more: { accepts?: number } = {}) {
  return yield* sign(signer(who), { source: "journal", events: [{ node, event, set, seen: yield* seenOf(node) }], ...more });
});
const say = (...a: Parameters<typeof signed>) => Effect.flatMap(signed(...a), act);
/** Why the door refused, with the timeline as it was. */
const refused = Effect.fnUntraced(function* (envelope: kernel.Envelope) {
  const before = yield* linesNow, e = yield* Effect.flip(act(envelope));
  assert.deepEqual(yield* linesNow, before);
  return e._tag === "Refused" ? e.rule : e._tag;
});
const signedBy = (e: kernel.Envelope) => signature(null, Buffer.from(signedBytes(e)), keys.get(e.actor as Who)!.privateKey).toString("base64");
const erase = (who: Who, whom: string) => signed(who, `erasure/${whom}`, "erase");
/** Waits for what another fiber does, and says what never came. */
const until = <E, R>(what: string, holds: Effect.Effect<boolean, E, R>) => Effect.gen(function* () { while (!(yield* holds)) yield* Effect.sleep(5); }).pipe(Effect.timeoutOrElse({ duration: "5 seconds", orElse: () => Effect.die(new Error(`never: ${what}`)) }));
/** Waits until what a line started has ended. */
const ended = until("the run ends", Effect.map(linesNow, (all) => all.some((l) => l.envelope.events.some((e) => e.kind === "run" && /fail|finish/u.test(e.event)))));

/** Every byte in a folder. */
const bytes = (dir: string): string => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => readFileSync(join(f.parentPath, f.name), "latin1")).join("\n");
const HERS = /sister|late to call|attachment/iu;
/** All that any reader is given: nodes, histories, the whole map, and the drafts that wait. */
const readers: readonly (kernel.Reader | null)[] = [null, ...(Object.keys(as) as Who[]).map((actor) => ({ actor, as: as[actor], roles: ["auditor"] })), { actor: "runner", as: "observation" }];
const told = (reader: kernel.Reader | null) => Effect.map(look(reader), (v) => {
  const ids = [...v.own.keys()];
  return { nodes: ids.map(v.node), history: ids.map(v.history), own: [...v.own], waiting: v.waiting };
});
/** The words found by whoever has the folder and every key that is left. */
const openable = (at: Place): string => {
  const left = existsSync(at.keys) ? readdirSync(at.keys).filter((f) => f.endsWith(".key")).map((f) => createSecretKey(Buffer.from(readFileSync(join(at.keys, f), "utf8"), "base64"))) : [];
  const parts = readdirSync(at.lines).flatMap((f) => keptParts((JSON.parse(readFileSync(join(at.lines, f), "utf8")) as kernel.Line).envelope.payload).parts);
  return parts.flatMap((p) => ("sealed" in p ? left.flatMap((key) => { try { return [unsealPart(p.sealed, key).text]; } catch { return []; } }) : [p.text])).join("\n");
};

/** Ada and Ben each keep a journal the model reads, two drafts about her wait, and her letter came back with her words in the report. */
const kept = Effect.gen(function* () {
  const sent: (readonly [kernel.Envelope, kernel.Answer])[] = [];
  const does = Effect.fnUntraced(function* (...a: Parameters<typeof signed>) { const e = yield* signed(...a); sent.push([e, yield* act(e)]); });
  yield* does("ada", "entry/a", "start", { words: "I missed my sister today." });
  yield* does("ada", "entry/a", "write", { words: "It was late to call her." });
  yield* does("ben", "entry/b", "start", { words: "Ben walked the dog." });
  yield* does("ada", "grant/a", "give", { to: "reader", entries: ["entry/a"] });
  yield* does("ben", "grant/b", "give", { to: "reader", entries: ["entry/b"] });
  yield* does("reader", "reading/1", "propose", { owner: "ada", entry: "entry/a", grant: "grant/a", element: "attachment", amplitude: 0.8, quote: "missed my sister" });
  yield* does("reader", "reading/2", "propose", { owner: "ada", entry: "entry/a", grant: "grant/a", element: "will", amplitude: 0.4, quote: "late to call" });
  yield* does("reader", "reading/b", "propose", { owner: "ben", entry: "entry/b", grant: "grant/b", element: "will", amplitude: 0.4, quote: "walked the dog" });
  yield* does("ada", "reading/1", "confirm");
  yield* does("reader", "entry/a", "revise", { note: "her sister again" });
  yield* does("reader", "client/2", "open", { who: "ada", note: "has a sister" });
  yield* does("ben", "client/a", "open", { who: "ada", note: "talks of her sister" });
  yield* does("ada", "letter/a", "send", { owner: "ada", words: "Dear sister" });
  yield* ended;
  return sent;
});

test("her words are in no file before anyone asks, and she and the model she lets read them (Erasure-plain.cfg of box-erasure)", async () => {
  const at = place();
  await running(opened(at), Effect.gen(function* () {
    yield* kept;
    const ada = yield* look({ actor: "ada", as: "act" }), reader = yield* look({ actor: "reader", as: "draft" });
    assert.deepEqual(ada.node("entry/a")?.data["parts"], ["I missed my sister today.", "It was late to call her."]);
    assert.equal(ada.nodes("run")[0]?.data["why"], "sent back: I MISSED MY SISTER");
    assert.deepEqual([ada.waiting[0]?.asks?.[0]?.set, reader.node("entry/a")?.data["parts"]], [{ note: "her sister again" }, ada.node("entry/a")?.data["parts"]]);
  }));
  assert.doesNotMatch(bytes(at.lines), HERS);
  assert.match(openable(at), HERS);
});

test("once she is erased no reader, no line and no copy gives her words, and all the rest still reads and proves true (Erasure-rewrite.cfg of box-erasure)", async () => {
  const at = place(), copy = place();
  const { sent, was, ben } = await running(opened(at), Effect.gen(function* () {
    const sent = yield* kept, was = yield* linesNow, ben = yield* told({ actor: "ben", as: "act" });
    // What any host ships, and any backup keeps: the lines, and never a key.
    cpSync(at.lines, copy.lines, { recursive: true });
    const tombstone = yield* erase("ada", "ada"), answer = yield* act(tombstone);
    assert.equal(answer.outcome._tag, "moved");
    return { sent: [...sent, [tombstone, answer] as const], was, ben };
  }));
  // Read again by a process that never held her key.
  await running(opened(at), Effect.gen(function* () {
    const lines = yield* linesNow, key = yield* receiptKey;
    for (const who of readers) assert.doesNotMatch(JSON.stringify(yield* told(who)), HERS, `${who?.actor}`);
    // Ben reads what he read. What he could read of her is empty, a client and a draft of another.
    const now = yield* told({ actor: "ben", as: "act" }), his = (v: typeof now) => v.nodes.filter((x) => x?.id !== "client/a");
    assert.deepEqual([his(now), now.waiting], [his(ben), ben.waiting.map((w) => ({ ...w, asks: null }))]);
    assert.deepEqual([now.nodes.find((x) => x?.id === "client/a")?.s, now.nodes.find((x) => x?.id === "client/a")?.data], ["open", {}]);
    // The tombstone says who and when, and holds nothing.
    const hers = (yield* look({ actor: "ada", as: "act" }));
    assert.deepEqual([hers.nodes("erasure").map((x) => [x.id, x.s, x.data]), hers.nodes("entry"), hers.waiting.map((w) => w.asks)], [[["erasure/ada", "erased", { by: "ada" }]], [], [null]]);

    assert.deepEqual(lines.slice(0, was.length), was);
    for (const { envelope: e } of lines) {
      if (e.actor !== "runner") assert.ok(verify(null, Buffer.from(signedBytes(e)), keys.get(e.actor)!.publicKey, Buffer.from(e.signature, "base64")));
      const { digests, parts } = keptParts(e.payload);
      assert.equal(openParts(e.payloadDigest, digests, parts.map(() => null))._tag, "Opened");
    }
    for (const [envelope, answer] of sent) assert.ok(provesKept(envelope, answer, key), `line ${answer.seq}`);
    const [older, newer] = [was, lines].map((l) => signCheckpoint(checkpointOf("journal", l), operator)) as [ReturnType<typeof signCheckpoint>, ReturnType<typeof signCheckpoint>];
    assert.ok(auditHolds(older, newer, proveExtends(was.length, lines), key));
    // Her own old act sent again is answered as it was, and the answer has none of it.
    assert.doesNotMatch(JSON.stringify(yield* act(sent[0]![0])), HERS);
  }));
  for (const words of [bytes(at.lines), bytes(copy.lines), openable(at), openable({ ...copy, keys: at.keys })]) assert.doesNotMatch(words, HERS);
  assert.match(openable(at), /walked the dog/u);
});

test("an old copy of the lines put back after the erasure still gives nothing, and takes nothing new of hers (Erasure-archkeys.cfg of box-erasure)", async () => {
  const at = place(), old = place(), post = office();
  await running(opened(at), Effect.gen(function* () {
    yield* kept;
    // Another letter, not yet posted when the copy was made.
    yield* admit(yield* signed("ada", "letter/b", "send", { owner: "ada", words: "Dear sister, again" }));
    cpSync(at.lines, old.lines, { recursive: true });
    yield* act(yield* erase("ada", "ada"));
  }));
  await running(opened({ ...old, keys: at.keys }, post), Effect.gen(function* () {
    for (const who of readers) assert.doesNotMatch(JSON.stringify(yield* told(who)), HERS);
    assert.equal((yield* look({ actor: "ben", as: "act" })).node("entry/b")?.data["owner"], "ben");
    assert.equal(yield* refused(yield* signed("ada", "entry/new", "start", { words: "my sister" })), "erased");
    // The old copy lost the tombstone too, and it is given again.
    assert.equal((yield* act(yield* erase("ada", "ada"))).outcome._tag, "moved");
  }));
  assert.equal(post.asked, 0, "no letter of hers is posted from the copy");
  assert.doesNotMatch(bytes(old.lines), HERS);
});

test("a host that dies between the tombstone and the key shows nothing meanwhile, and destroys the key when it starts", async () => {
  const at = place(), hers = () => readdirSync(at.keys).filter((f) => f.endsWith(".key")).length;
  await running(opened(at), kept);
  assert.equal(hers(), 2);
  await running(opened(at, office(), (k) => ({ ...k, destroy: () => Effect.never })), Effect.gen(function* () {
    const dying = yield* Effect.forkChild(act(yield* erase("ada", "ada")));
    yield* until("the tombstone lands", Effect.map(linesNow, (all) => all.some((l) => l.envelope.events[0]?.event === "erase")));
    for (const who of readers) assert.doesNotMatch(JSON.stringify(yield* told(who)), HERS);
    assert.equal(yield* refused(yield* signed("ada", "entry/new", "start", { words: "my sister" })), "erased");
    // No receipt says it is done, because it is not.
    assert.equal(dying.pollUnsafe(), undefined);
  }));
  assert.equal(hers(), 2, "the key is still there");
  await running(opened(at), until("the key goes", Effect.sync(() => hers() === 1)));
  assert.doesNotMatch(openable(at), HERS);
});

test("a host that dies before her pages are written again does it when it starts, and an answer waits for them", async () => {
  const at = place(), now = { stops: false };
  const pages = { over: (p: typeof kernel.Projector.Service) => ({ ...p, sweep: Effect.suspend(() => (now.stops ? Effect.never : p.sweep)) }) };
  await running(opened(at, office(), undefined, pages), Effect.gen(function* () {
    yield* kept;
    yield* until("her page is written", Effect.sync(() => HERS.test(bytes(at.pages))));
    now.stops = true;
    const dying = yield* Effect.forkChild(act(yield* erase("ada", "ada")));
    yield* until("her key goes", Effect.sync(() => readdirSync(at.keys).filter((f) => f.endsWith(".key")).length === 1));
    assert.equal(dying.pollUnsafe(), undefined);
  }));
  writeFileSync(join(at.pages, ".draft-1"), "my sister");
  now.stops = false;
  await running(opened(at, office(), undefined, pages), until("the start puts it right", Effect.sync(() => !HERS.test(bytes(at.pages)))));
});

test("a start while no key can be read finishes the erasure once they can, with nobody asking", async () => {
  const at = place(), down = Effect.fail(new StoreFailed({ op: "read a key", cause: "down" })), now = { down: true };
  await running(opened(at), kept);
  await running(opened(at, office(), (k) => ({ ...k, destroy: () => Effect.never })), Effect.gen(function* () {
    yield* Effect.forkChild(act(yield* erase("ada", "ada")));
    yield* until("the tombstone lands", Effect.map(linesNow, (all) => all.some((l) => l.envelope.events[0]?.event === "erase")));
  }));
  const ask = <A,>(is: Effect.Effect<A, StoreFailed>) => Effect.suspend((): typeof is => (now.down ? down : is)), hers = () => readdirSync(at.keys).filter((f) => f.endsWith(".key")).length;
  await running(opened(at, office(), (k) => ({ ...k, keyOf: (who) => ask(k.keyOf(who)), destroy: (who) => ask(k.destroy(who)) })), Effect.gen(function* () {
    yield* Effect.sleep(100);
    assert.equal(hers(), 2);
    now.down = false;
    yield* until("the key goes", Effect.sync(() => hers() === 1));
  }));
});

test("only she erases herself, or whom the product lets: not another person, nobody over her name, and no agent", async () => {
  const at = place();
  await running(opened(at), Effect.gen(function* () {
    yield* kept;
    const ask = { source: "journal", events: [{ node: "erasure/ada", event: "erase" }] }, stranger = generateKeyPairSync("ed25519").privateKey;
    assert.equal(yield* refused(yield* sign(signer("ada", stranger), ask)), "Unsigned");
    assert.equal(yield* refused(yield* erase("ben", "ada")), "authority");
    assert.equal(yield* refused(yield* erase("reader", "ada")), "person-originates");
    assert.equal(yield* refused(yield* signed("ada", "erasure/ada", "erase", { why: "my sister" })), "no-event");
    assert.match(JSON.stringify(yield* told({ actor: "ada", as: "act" })), HERS);
    assert.equal((yield* act(yield* erase("cy", "ada"))).outcome._tag, "moved");
    for (const who of readers) assert.doesNotMatch(JSON.stringify(yield* told(who)), HERS);
    assert.deepEqual((yield* look({ actor: "cy", as: "act" })).nodes("erasure").map((x) => x.data), [{ by: "cy" }]);
  }));
  assert.doesNotMatch(openable(at), HERS);
});

test("erased twice is erased once: the same act has its answer, and another is refused", async () => {
  const at = place();
  await running(opened(at), Effect.gen(function* () {
    yield* kept;
    const once = yield* erase("ada", "ada"), first = yield* admit(once);
    assert.equal(readdirSync(at.keys).filter((f) => f.endsWith(".key")).length, 1, "the key is gone before the answer comes");
    const again = yield* act(once);
    assert.deepEqual([again.seq, again.outcome], [first.seq, first.outcome]);
    assert.equal(yield* refused(yield* erase("ada", "ada")), "no-row");
    assert.equal(yield* refused(yield* erase("cy", "ada")), "no-row");
  }));
});

test("no act, draft or accept of hers or about her lands afterwards, whoever sends it", async () => {
  const at = place();
  await running(opened(at), Effect.gen(function* () {
    yield* kept;
    // Signed before, sent after.
    const waited = yield* signed("ada", "reading/2", "confirm"), written = yield* signed("ada", "entry/a", "write", { words: "My sister wrote." });
    const draft = (yield* look({ actor: "ada", as: "act" })).waiting[0]!, accept = yield* signed("ada", "entry/a", "revise", { note: "her sister again" }, { accepts: draft.seq });
    yield* act(yield* erase("ada", "ada"));
    assert.deepEqual([yield* refused(waited), yield* refused(written), yield* refused(accept)], ["erased", "erased", "authority"]);
    assert.equal(yield* refused(yield* signed("ada", "entry/new", "start", { words: "my sister" })), "erased");
    assert.equal(yield* refused(yield* signed("reader", "reading/late", "propose", { owner: "ada", entry: "entry/a", grant: "grant/a", element: "will", amplitude: 0.4, quote: "sister" })), "erased");
    // The client's record names nobody any more, and it is still hers.
    assert.equal(yield* refused(yield* signed("ben", "client/a", "revise", { note: "her sister called" })), "erased");
    assert.equal(yield* refused(yield* signed("ben", "client/new", "open", { who: "ada", note: "her sister called" })), "erased");
    assert.equal((yield* say("ben", "entry/b", "write", { words: "And fed it." })).outcome._tag, "moved");
    // The model may still take back what it drafted, which says nothing.
    assert.deepEqual((yield* look({ actor: "reader", as: "draft" })).waiting.map((w) => w.asks), [null, null]);
    assert.equal((yield* act(yield* sign(signer("reader"), { source: "journal", declines: draft.seq }))).outcome._tag, "refused");
    assert.equal((yield* look({ actor: "reader", as: "draft" })).waiting.length, 1);
  }));
  assert.doesNotMatch(bytes(at.lines), HERS);
});

test("work for her that has begun ends, with its report unreadable, and work that has not never starts", async () => {
  const at = place(), gate = Effect.runSync(Deferred.make<void>());
  const slow = office(Deferred.await(gate).pipe(Effect.andThen(Effect.fail(new NotDone({ why: "sent back: DEAR SISTER" })))));
  await running(opened(at, slow), Effect.gen(function* () {
    yield* say("ada", "letter/a", "send", { owner: "ada", words: "Dear sister" });
    yield* until("the post is asked", Effect.sync(() => slow.asked > 0));
    yield* admit(yield* signed("ada", "letter/b", "send", { owner: "ada", words: "Dear sister, again" }));
    yield* act(yield* erase("ada", "ada"));
    yield* Deferred.succeed(gate, undefined);
    yield* ended;
    const runs = (yield* linesNow).flatMap((l) => l.envelope.events.filter((e) => e.kind === "run").map((e) => e.event));
    assert.deepEqual(runs, ["owe", "start", "fail"]);
    for (const who of readers) assert.doesNotMatch(JSON.stringify(yield* told(who)), HERS);
  }));
  const next = office();
  await running(opened(at, next), Effect.gen(function* () { yield* kernel.settle(); yield* Effect.sleep(50); }));
  assert.deepEqual([slow.asked, next.asked], [1, 0]);
  assert.doesNotMatch(bytes(at.lines), HERS);
  assert.doesNotMatch(openable(at), HERS);
});

test("an event of hers that says nothing still means what it meant", async () => {
  await running(opened(place()), Effect.gen(function* () {
    yield* say("ben", "client/a", "open", { who: "ada", note: "talks of her sister" });
    yield* say("ben", "client/a", "close");
    yield* act(yield* erase("ada", "ada"));
    const closed = (yield* look()).node("client/a");
    assert.deepEqual([closed?.s, closed?.data], ["closed", { closed: true }]);
  }));
});

test("a write that does not say whom it is about is refused, so no words are kept that no erasure reaches", async () => {
  const at = place();
  await running(opened(at), Effect.gen(function* () {
    assert.equal(yield* refused(yield* signed("ben", "client/x", "open", { note: "talks of her sister" })), "no-event");
    assert.equal(yield* refused(yield* signed("ben", "letter/x", "send", { owner: "ada" })), "no-event");
  }));
});

test("nobody lands words it cannot read: a part copied from the lines still sealed is no signed payload", async () => {
  await running(opened(place()), Effect.gen(function* () {
    const hers = yield* signed("ada", "entry/a", "start", { words: "I missed my sister today." });
    yield* act(hers);
    const { payload } = (yield* linesNow)[0]!.envelope, mine = { ...hers, id: "copied", actor: "ben", payload };
    assert.equal(yield* refused({ ...mine, signature: signedBy(mine) }), "Unsigned");
  }));
});

test("a keyring that shows no key where the lines say there is one stops the model, and never shows a journal with holes or makes a second key", async () => {
  const at = place(), other = place();
  await running(opened(at), kept);
  await running(opened({ ...at, keys: other.keys }), Effect.gen(function* () {
    const read = yield* Effect.flip(look({ actor: "ada", as: "act" })), act_ = yield* Effect.flip(admit(yield* signed("ada", "entry/a", "write", { words: "My sister wrote." })));
    assert.deepEqual([read._tag, act_._tag], ["NotNow", "NotNow"]);
  }));
  assert.deepEqual(existsSync(other.keys) ? readdirSync(other.keys) : [], []);
  await running(opened(at), Effect.map(look({ actor: "ada", as: "act" }), (v) => assert.equal(v.nodes("entry").length, 1)));
});
