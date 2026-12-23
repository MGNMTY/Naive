// The smallest box as a founder meets it, over HTTP, in whatever runtime the lab is: every test sends what a browser would
// and reads the answers, and then what was stored.
import assert from "node:assert/strict";
import { sign } from "node:crypto";
import { keyIdOf } from "../../../core/signing.ts";
import { type Envelope, signedBytes } from "../../../../../kernel/src/ports/timeline.ts";
import { foundBusiness, foundSpace, newBoxId, newPersonId, readHeaders, type Signer } from "../acts.ts";
import { type Answered, businessOf, change, INES, type Lab, LANTERN, linesIn, now, renamed, signer, spaceOf, type Stored, until, visitor } from "./lab.ts";

const PLAIN = ["Ines", "Quintela", "Lantern", "Orchard", "Lisbon", "discovery"];
/** Every text stored for a box, with the encrypted parts of its lines turned back from base64 too. */
const textsOf = ({ tables, objects, keys }: Stored): readonly string[] => {
  const texts = [JSON.stringify(tables), ...Object.values(objects), ...Object.values(keys)];
  return [...texts, ...texts.flatMap((t) => [...t.matchAll(/[A-Za-z0-9+/]{40,}={0,2}/g)].map(([b]) => Buffer.from(b, "base64").toString("latin1")))];
};
/** The keys of a box without its lookups', which the alarm makes whenever it comes round. */
const keysOf = ({ keys }: Stored) => Object.fromEntries(Object.entries(keys).filter(([name]) => !name.endsWith("/lookups")));

export const hostedCases = (lab: Lab): ReadonlyMap<string, () => Promise<void>> => {
  const cases = new Map<string, () => Promise<void>>(), it = (what: string, run: () => Promise<void>) => cases.set(what, run);
  const who = visitor(lab);
  const refused = async (answer: Promise<Answered>, status: number, rule: string) => {
    const got = await answer;
    assert.deepEqual([got.status, got.body.refused], [status, rule], JSON.stringify(got));
    return got.body;
  };

  it("a founder's own space and their organization are founded, written and read back", async () => {
    const ines = signer(), space = await spaceOf(who, ines), org = await businessOf(who, ines);
    for (const { box, answer } of [space, org]) {
      assert.equal(answer.status, 200, JSON.stringify(answer.body));
      assert.deepEqual([answer.body.receipt.box, answer.body.receipt.seq, answer.body.receipt.outcome._tag], [box, 1, "moved"]);
    }
    const me = await who.read(space.box, `records/founder-private/${ines.person}`, ines);
    assert.deepEqual(me.body.record.value, { private: true, id: ines.person, name: INES.name, country: "PT", time_zone: "Europe/Lisbon" });
    const venture = await who.read(org.box, `records/venture/${org.box}`, ines);
    assert.deepEqual([venture.body.record.value.name, venture.body.record.seen, venture.body.record.line.seq], ["Lantern Orchard", 1, 1]);
    const next = await who.act(org.box, renamed(org.box, ines, "Lantern & Sons", venture.body.record.seen));
    assert.deepEqual([next.status, next.body.receipt.seq], [200, 2]);
    const list = await who.read(org.box, "records/venture", ines);
    assert.deepEqual(list.body.records.map((r) => [r.id, r.value.name]), [[org.box, "Lantern & Sons"]]);
    assert.deepEqual((await who.read(org.box, "records/founder", ines)).body.records.map((r) => r.value.name), ["Ines Quintela"]);
    await refused(who.read(org.box, "records/founder/p-nobody1", ines), 404, "no-such-record");
    await refused(who.read(org.box, "records/founder-private", ines), 404, "no-such-type");
  });

  it("a box nobody founded answers so, and stores nothing, whoever asks and whatever they send", async () => {
    const ines = signer(), box = newBoxId("eu");
    await refused(who.read(box, "records/venture", ines), 404, "no-such-business");
    await refused(who.unnamed(box, "records/venture"), 404, "no-such-business");
    await refused(who.act(box, renamed(box, ines, "Nothing", 1)), 404, "no-such-business");
    const whole = foundBusiness(box, ines, LANTERN, now());
    await refused(who.act(box, { ...whole, signature: foundBusiness(box, signer(ines.person), LANTERN, now()).signature }), 401, "unsigned");
    // The founding act of another box, sent here.
    await refused(who.act(box, foundBusiness(newBoxId("eu"), ines, LANTERN, now())), 403, "another-box");
    await refused(who.act(box, foundBusiness(box, ines, { ...LANTERN, country: "Portugal" }, now())), 422, "schema");
    for (const id of ["eu-short", "xx-0123456789abcdef", "eu-0123456789ABCDEF"]) await refused(who.read(id, "records/venture", ines), 404, "no-such-business");
    const { tables, objects, keys, alarm } = await lab.stored(box);
    assert.deepEqual({ tables, objects, keys, alarm }, { tables: {}, objects: {}, keys: {}, alarm: false });
  });

  it("nobody reaches a box without an account, and an account alone opens nothing", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), path = `records/venture/${box}`;
    for (const account of ["", "nobody"]) {
      const stranger = visitor(lab, account);
      await refused(stranger.read(box, path, ines), 401, "no-account");
      await refused(stranger.act(box, renamed(box, ines, "x", 1)), 401, "no-account");
    }
    await refused(visitor(lab, "account-2").unnamed(box, path), 401, "unnamed");
  });

  it("a read names who asks, and answers only someone who is in the box", async () => {
    const ines = signer(), omar = signer(), one = await businessOf(who, ines), two = await businessOf(who, omar, { ...LANTERN, name: "Other", founder: "Omar" });
    const path = `records/venture/${one.box}`;
    await refused(who.unnamed(one.box, path), 401, "unnamed");
    await refused(who.read(one.box, path, omar), 403, "not-in-this-business");
    await refused(who.read(one.box, path, { ...omar, person: ines.person }), 403, "not-in-this-business");
    await refused(who.read(one.box, path, { ...ines, person: omar.person }), 401, "identity-wrong-holder");
    await refused(who.read(one.box, path, { ...ines, privateKeyPem: omar.privateKeyPem }), 401, "identity-bad-signature");
    await refused(who.read(one.box, path, ines, new Date(Date.now() - 6 * 60_000).toISOString()), 401, "identity-stale");
    // A statement signed for one record, for another box or for another path answers nothing else.
    const headers = { "x-lab-account": "account-1", ...readHeaders(one.box, path, ines, now()) };
    assert.equal((await lab.send("GET", `/b/${one.box}/${path}`, headers)).status, 200);
    await refused(lab.send("GET", `/b/${one.box}/records/venture`, headers), 401, "identity-mismatch");
    await refused(lab.send("GET", `/b/${two.box}/${path}`, headers), 401, "identity-mismatch");
    await refused(lab.send("GET", `/b/${one.box}/${path}`, { ...headers, "x-naive-signature": "bm90IGFuIGFjdA==" }), 401, "identity-malformed");
  });

  it("an act that is not its signer's, or not for this box, changes nothing", async () => {
    const ines = signer(), omar = signer(), { box } = await businessOf(who, ines), other = await businessOf(who, omar);
    const good = renamed(box, ines, "Renamed", 1), before = linesIn(await lab.stored(box));
    const swapped = (over: Partial<Envelope>) => who.act(box, { ...good, ...over });
    await refused(swapped({ signature: renamed(box, ines, "x", 1).signature }), 401, "unsigned");
    await refused(swapped({ time: now().replace("2026", "2025") }), 401, "unsigned");
    await refused(swapped({ actor: omar.person }), 401, "unsigned");
    await refused(swapped({ payload: renamed(box, ines, "Another name", 1).payload }), 401, "unsigned");
    await refused(who.act(box, renamed(box, omar, "x", 1)), 401, "unsigned");
    await refused(who.act(other.box, good), 403, "another-box");
    await refused(who.act(box, { ...good, entryclass: "observation" }), 403, "authority");
    await refused(who.raw(box, "{"), 400, "malformed");
    await refused(who.raw(box, JSON.stringify({ hello: "there" })), 400, "malformed");
    await refused(who.raw(box, JSON.stringify({ ...good, note: "x".repeat(1_000_000) })), 413, "too-large");
    assert.deepEqual(linesIn(await lab.stored(box)), before);
  });

  it("an act is judged: its schema, its record's id, what its signer had read, and what a box may hold", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), space = await spaceOf(who, ines);
    const venture = `venture/${box}`, act = (over: { readonly node?: string; readonly seen?: number; readonly set: Record<string, unknown>; readonly removed?: string[]; readonly event?: string }) =>
      who.act(box, change(box, ines, { node: venture, seen: 1, ...over }));
    await refused(act({ set: { status: "asleep" } }), 422, "schema");
    await refused(act({ set: {}, removed: ["name"] }), 422, "schema");
    await refused(act({ set: { id: "eu-another" } }), 422, "id");
    await refused(act({ set: { name: "x" }, event: "rename" }), 422, "no-event");
    await refused(act({ set: { phase: "scale" } }), 422, "phase");
    await refused(act({ node: "venture/other", seen: 0, set: { id: "other" } }), 422, "id");
    await refused(act({ node: `founder-private/${ines.person}`, seen: 0, set: { private: true, id: ines.person } }), 422, "not-held-here");
    await refused(who.act(space.box, change(space.box, ines, { node: `venture/${space.box}`, seen: 0, set: { id: space.box } })), 422, "not-held-here");
    // Only whose space it is, is in it.
    await refused(who.act(space.box, change(space.box, ines, { node: "founder-private/p-other001", seen: 0, set: { private: true, id: "p-other001" } })), 422, "id");
    assert.equal((await act({ set: { name: "Second" } })).status, 200);
    await refused(act({ set: { name: "Third" } }), 409, "stale");
    assert.equal(linesIn(await lab.stored(box)).held, 2);
  });

  it("the same act sent again is answered with its first receipt, and its id over other words is refused", async () => {
    const ines = signer(), { box, act, answer } = await businessOf(who, ines);
    const next = renamed(box, ines, "Once", 1), first = await who.act(box, next);
    for (const [again, was] of [[next, first], [act, answer]] as const) assert.deepEqual(await who.act(box, again), was);
    await refused(who.act(box, { ...renamed(box, ines, "Twice", 2), id: next.id }), 401, "unsigned");
    const forged = { ...next, signature: Buffer.from("no signature").toString("base64") };
    await refused(who.act(box, forged), 401, "unsigned");
    const other = { ...renamed(box, ines, "Twice", 2), id: next.id };
    const reused = { ...other, signature: sign(null, Buffer.from(signedBytes(other)), ines.privateKeyPem).toString("base64") };
    await refused(who.act(box, reused), 409, "id-reused");
    assert.equal(linesIn(await lab.stored(box)).held, 2);
  });

  it("a second device's key is let in by the first, and a revoked key signs and reads nothing", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), phone = signer(ines.person), id = keyIdOf(phone.publicKey), node = `signing-key/${id}`, at = now();
    const propose = { node, seen: 0, event: "propose", set: { id, holder: { kind: "person", id: ines.person }, alg: "ed25519", public_key: phone.publicKey, status: "proposed", proposed_at: at } };
    const activate = (by: string, seen: number) => ({ node, seen, event: "activate", set: { status: "active", activated: { by, person: ines.person, at } } });
    await refused(who.act(box, change(box, phone, propose, activate("bootstrap", 0))), 401, "unsigned");
    assert.equal((await who.act(box, change(box, ines, propose))).status, 200);
    await refused(who.act(box, change(box, phone, activate(id, 1))), 401, "key-inactive");
    await refused(who.read(box, "records/venture", phone), 401, "identity-inactive-key");
    assert.equal((await who.act(box, change(box, ines, activate(keyIdOf(ines.publicKey), 1)))).status, 200);
    assert.equal((await who.read(box, "records/venture", phone)).status, 200);
    const old = keyIdOf(ines.publicKey), revoke = (key: string, by: string, seen: number, as: Signer) =>
      who.act(box, change(box, as, { node: `signing-key/${key}`, seen, event: "revoke", set: { status: "revoked", revoked: { by, person: ines.person, at, why: "the laptop was lost" } } }));
    assert.equal((await revoke(old, id, 2, phone)).status, 200);
    await refused(who.read(box, "records/venture", ines), 401, "identity-revoked-key");
    await refused(who.act(box, renamed(box, ines, "x", 1)), 401, "key-inactive");
    await refused(revoke(id, id, 2, phone), 422, "guard");
  });

  it("a founder adds another founder, who then reads and writes, and someone who is no founder does neither", async () => {
    const ines = signer(), omar = signer(), { box } = await businessOf(who, ines), at = now(), id = keyIdOf(omar.publicKey), node = `signing-key/${id}`;
    const key = [
      { node, seen: 0, event: "propose", set: { id, holder: { kind: "person", id: omar.person }, alg: "ed25519", public_key: omar.publicKey, status: "proposed", proposed_at: at } },
      { node, seen: 0, event: "activate", set: { status: "active", activated: { by: keyIdOf(ines.publicKey), person: ines.person, at } } },
    ] as const;
    // A key alone is not a place in the business.
    assert.equal((await who.act(box, change(box, ines, ...key))).status, 200);
    await refused(who.read(box, "records/venture", omar), 403, "not-in-this-business");
    await refused(who.act(box, renamed(box, omar, "Mine", 1)), 403, "not-in-this-business");
    assert.equal((await who.act(box, change(box, ines, { node: `founder/${omar.person}`, seen: 0, set: { id: omar.person, name: "Omar Vance", role: "co-founder", joined: null } }))).status, 200);
    assert.equal((await who.act(box, renamed(box, omar, "Ours", 1))).status, 200);
    assert.equal((await who.read(box, `records/venture/${box}`, omar)).body.record.value.name, "Ours");
  });

  it("the object ended between any two steps of founding and of an act loses nothing told, and the act sent again is answered", async () => {
    for (let step = 1, ended = true; ended; step++) {
      const ines = signer(), box = newBoxId("eu"), act = foundBusiness(box, ines, LANTERN, now());
      await lab.control(box, { endAt: step });
      const first = await who.act(box, act).catch((e: unknown) => ({ status: 0, body: String(e) }));
      ended = (await lab.stored(box)).endAt === null;
      await lab.control(box, { endAt: 0 });
      assert.ok(ended || first.status === 200, `founding with ${step} steps: ${JSON.stringify(first)}`);
      const again = await until(() => who.act(box, act), (a) => a.status === 200);
      assert.equal(again.body.receipt.seq, 1);
      const next = renamed(box, ines, "Next", 1);
      await lab.control(box, { endAt: step });
      await who.act(box, next).catch(() => null);
      const cut = (await lab.stored(box)).endAt === null;
      await lab.control(box, { endAt: 0 });
      ended ||= cut;
      // Nobody sends it again: a line the object kept reaches R2 on its own.
      const rests = await until(() => lab.stored(box).then(linesIn), (l) => l.held === l.shipped && l.held > 0);
      assert.equal((await until(() => who.act(box, next), (a) => a.status === 200)).body.receipt.seq, 2, `an act ended at step ${step}, which left ${JSON.stringify(rests)}`);
      assert.equal((await who.read(box, `records/venture/${box}`, ines)).body.record.value.name, "Next");
      assert.equal(linesIn(await lab.stored(box)).held, 2);
      assert.ok(step < 100, "it always ends");
    }
  });

  it("the runtime stopped and started, the record is still there", async () => {
    const ines = signer(), { box } = await businessOf(who, ines);
    await lab.restart();
    assert.equal((await who.read(box, `records/venture/${box}`, ines)).body.record.value.name, "Lantern Orchard");
    assert.equal((await who.act(box, renamed(box, ines, "After", 1))).body.receipt.seq, 2);
  });

  it("the database lost, every line is taken back from R2 before anyone is served", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), next = renamed(box, ines, "Kept", 1), told = await who.act(box, next);
    const before = await lab.stored(box);
    await lab.control(box, { empty: true });
    assert.equal(linesIn(await lab.stored(box)).held, 0);
    assert.equal((await who.read(box, `records/venture/${box}`, ines)).body.record.value.name, "Kept");
    const after = await lab.stored(box);
    const lines = (s: Stored) => s.tables["line"]?.map((l) => JSON.parse(String(l["body"])));
    assert.deepEqual(lines(after), lines(before));
    assert.deepEqual(await who.act(box, next), told);
    assert.equal((await who.act(box, renamed(box, ines, "Goes on", 2))).body.receipt.seq, 3);
  });

  it("while R2 is down an act waits and nobody is told, readers see what was stored before, and it ships on its own", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), next = renamed(box, ines, "Waits", 1), path = `records/venture/${box}`;
    await lab.control(box, { r2: "down" });
    const kept = await who.act(box, next);
    assert.deepEqual([kept.status, kept.body.waits, kept.body.receipt], [202, true, undefined]);
    assert.equal((await who.read(box, path, ines)).body.record.value.name, "Lantern Orchard");
    // One that wakes meanwhile cannot take its lines back, and serves nobody.
    await lab.control(box, { end: true });
    await refused(who.read(box, path, ines), 503, "not-now");
    await lab.control(box, { r2: "up" });
    await until(() => who.read(box, path, ines), (a) => a.status === 200 && a.body.record.value.name === "Waits");
    assert.deepEqual([(await who.act(box, next)).body.receipt.seq, linesIn(await lab.stored(box)).held], [2, 2]);
  });

  it("the door judges by the lines that still wait too: a key revoked while R2 is down signs nothing from then on", async () => {
    const ines = signer(), phone = signer(ines.person), { box } = await businessOf(who, ines), at = now(), id = keyIdOf(phone.publicKey), node = `signing-key/${id}`;
    const by = keyIdOf(ines.publicKey);
    assert.equal((await who.act(box, change(box, ines,
      { node, seen: 0, event: "propose", set: { id, holder: { kind: "person", id: ines.person }, alg: "ed25519", public_key: phone.publicKey, status: "proposed", proposed_at: at } },
      { node, seen: 0, event: "activate", set: { status: "active", activated: { by, person: ines.person, at } } }))).status, 200);
    await lab.control(box, { r2: "down" });
    const revoke = change(box, ines, { node, seen: 2, event: "revoke", set: { status: "revoked", revoked: { by, person: ines.person, at, why: "stolen" } } });
    assert.equal((await who.act(box, revoke)).status, 202);
    await refused(who.act(box, renamed(box, phone, "Taken", 1)), 401, "key-inactive");
    assert.equal((await who.act(box, renamed(box, ines, "Mine", 1))).status, 202);
    await lab.control(box, { r2: "up" });
    assert.deepEqual([(await who.act(box, revoke)).body.receipt.seq, (await who.read(box, `records/venture/${box}`, ines)).status], [3, 200]);
    await until(() => who.read(box, `records/venture/${box}`, ines), (a) => a.body.record.value.name === "Mine");
  });

  it("while R2 is down a founding is refused or waits, and is never taken for a box nobody founded", async () => {
    const ines = signer(), box = newBoxId("eu"), act = foundBusiness(box, ines, LANTERN, now());
    await lab.control(box, { r2: "down" });
    await refused(who.act(box, act), 503, "not-now");
    await refused(who.read(box, "records/venture", ines), 503, "not-now");
    await lab.control(box, { r2: "up" });
    assert.equal((await who.act(box, act)).status, 200);
  });

  it("a key that is not here yet, or a key store that does not answer, is asked again and never replaced or taken for an erasure", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), path = `records/venture/${box}`, before = keysOf(await lab.stored(box));
    for (const kv of ["silent", "down"] as const) {
      await lab.control(box, { kv });
      await lab.control(box, { end: true });
      await refused(who.read(box, path, ines), 503, "not-now");
      await refused(who.act(box, renamed(box, ines, "x", 1)), 503, "not-now");
      await lab.control(box, { empty: true });
      await refused(who.act(box, renamed(box, ines, "x", 1)), 503, "not-now");
    }
    await lab.control(box, { kv: "up" });
    assert.equal((await who.read(box, path, ines)).body.record.value.name, "Lantern Orchard");
    assert.deepEqual(keysOf(await lab.stored(box)), before);
  });

  it("two boxes at once never see each other's rows, objects or keys", async () => {
    const ines = signer(), [a, b] = await Promise.all([businessOf(who, ines), businessOf(who, ines, { ...LANTERN, name: "Second Orchard" })]);
    await Promise.all(Array.from({ length: 12 }, (_, i) => who.act(i % 2 ? a.box : b.box, change(i % 2 ? a.box : b.box, ines, { node: `founder/p-person${i}0`, seen: 0, set: { id: `p-person${i}0`, name: `Person ${i}`, role: "co-founder", joined: null } })).then((r) => assert.equal(r.status, 200, JSON.stringify(r.body)))));
    const kept = [await lab.stored(a.box), await lab.stored(b.box)];
    for (const [i, own] of kept.entries()) {
      const mine = i === 0 ? a.box : b.box, other = i === 0 ? b.box : a.box;
      assert.deepEqual(linesIn(own), { held: 7, shipped: 7 });
      assert.equal(Object.keys(own.objects).length, 7);
      for (const name of [...Object.keys(own.objects), ...Object.keys(own.keys)]) assert.ok(name.startsWith(`boxes/${mine}/`), name);
      assert.ok(!JSON.stringify(own).includes(other));
      const people = (await who.read(mine, "records/founder", ines)).body.records.map((r) => r.id);
      assert.deepEqual(people.filter((id: string) => id.startsWith("p-person")).sort(), Array.from({ length: 12 }, (_, n) => n).filter((n) => n % 2 === (i === 0 ? 1 : 0)).map((n) => `p-person${n}0`).sort());
      await refused(who.read(other, `records/venture/${mine}`, ines), 404, "no-such-record");
    }
    const [one, two] = kept.map((k) => new Set([...Object.values(k.keys), ...Object.values(k.objects)]));
    assert.ok([...one!].every((v) => !two!.has(v)));
  });

  it("nothing a person wrote can be read in the database, in R2 or in the key store", async () => {
    const ines = signer(), space = await spaceOf(who, ines), org = await businessOf(who, ines);
    for (const box of [space.box, org.box]) {
      const stored = await lab.stored(box), texts = textsOf(stored);
      assert.ok(texts.length > 8 && linesIn(stored).held === 1 && Object.keys(stored.objects).length === 1);
      for (const word of PLAIN) assert.deepEqual(texts.filter((t) => t.includes(word)).map((t) => t.slice(0, 200)), [], word);
    }
    // What stays in the open: ids, node names, events, times and digests.
    assert.ok(Object.values((await lab.stored(org.box)).objects)[0]?.includes(ines.person));
    assert.deepEqual(Object.keys(keysOf(await lab.stored(org.box))).sort(), [`boxes/${org.box}/keys/business`, `boxes/${org.box}/keys/person/${ines.person}`]);
  });

  it("what is about a person is encrypted under that person's key, and the rest under the business's", async () => {
    const ines = signer(), space = await spaceOf(who, ines), org = await businessOf(who, ines), theirs = `person/${ines.person}`;
    const partsOf = async (box: string) => {
      const { envelope }: { envelope: Envelope } = JSON.parse(Object.values((await lab.stored(box)).objects)[0]!);
      return envelope.events.map((e, i) => [e.kind, JSON.parse(envelope.payload).parts[i].key] as const);
    };
    assert.deepEqual(await partsOf(org.box), [["venture", "business"], ["founder", theirs], ["signing-key", "business"], ["signing-key", "business"]]);
    const own = (await partsOf(space.box)).filter(([kind]) => kind !== "signing-key");
    assert.deepEqual(own, [["workspace-founder", theirs], ["founder-private", theirs]]);
  });

  it("the lookups a type declares are kept by the alarm, through the last line, with no one asking", async () => {
    const ines = signer(), { box } = await businessOf(who, ines);
    for (const n of [1, 2, 3]) assert.equal((await who.act(box, change(box, ines, { node: `support-case/case-${n}`, seen: 0, set: { id: `case-${n}`, opened: now(), channel: "email", kind: "problem", summary: "Cannot sign in", status: "new", external_id: `h-${n}` } }))).status, 200);
    const kept = await until(() => lab.stored(box), (s) => (s.tables["lookup"] ?? []).length === 1 && (s.tables["lookup"] ?? []).every((l) => l["built"] === null && l["through"] === 4));
    assert.equal(kept.tables["lookup_row"]?.length, 3);
    assert.ok(Object.keys(kept.keys).includes(`boxes/${box}/keys/lookups`));
    // The database lost, they are worked out again, under new keys.
    await lab.control(box, { empty: true });
    await who.read(box, "records/venture", ines);
    const again = await until(() => lab.stored(box), (s) => (s.tables["lookup_row"] ?? []).length === 3);
    assert.ok(again.tables["lookup_row"]?.every((r) => !kept.tables["lookup_row"]?.some((k) => k["hash"] === r["hash"])));
  });

  it("two people who write one record at once: one is told, the other is told it moved", async () => {
    const ines = signer(), { box } = await businessOf(who, ines);
    const answers = await Promise.all(["A", "B", "C", "D"].map((name) => who.act(box, renamed(box, ines, name, 1))));
    assert.deepEqual(answers.map((a) => a.status).sort(), [200, 409, 409, 409]);
    // Acts on different records at once all land.
    const both = await Promise.all(Array.from({ length: 8 }, (_, i) => who.act(box, change(box, ines, { node: `founder/p-many00${i}`, seen: 0, set: { id: `p-many00${i}`, name: `N ${i}`, role: "co-founder", joined: null } }))));
    assert.deepEqual(both.map((a) => a.body.receipt?.seq).sort((x, y) => x - y), [3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("two foundings of one box at once: one founds it, and the other is told someone did", async () => {
    const box = newBoxId("us"), [ines, omar] = [signer(newPersonId()), signer(newPersonId())];
    const answers = await Promise.all([ines, omar].map((s) => who.act(box, foundBusiness(box, s, LANTERN, now()))));
    // The other has no key there, or was judged first and lands second.
    const [won, lost] = answers.map((a) => a.status).sort();
    assert.ok(won === 200 && (lost === 401 || lost === 409), JSON.stringify(answers));
    assert.equal(linesIn(await lab.stored(box)).held, 1);
    await refused(who.act(box, foundSpace(box, ines, INES, now())), answers[0]?.status === 200 ? 422 : 401, answers[0]?.status === 200 ? "not-held-here" : "unsigned");
  });
  return cases;
};
