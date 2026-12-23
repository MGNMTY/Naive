// The smallest box as a founder meets it, over HTTP, in whatever runtime the lab is: every test sends what a browser would
// and reads the answers, and then what was stored.
import assert from "node:assert/strict";
import { sign } from "node:crypto";
import { keyIdOf, newKeyPair } from "../../../core/signing.ts";
import { type Envelope, signedBytes } from "../../../../../kernel/src/ports/timeline.ts";
import { type Approved, type Asked, changePasskeys, endKeys, foundBusiness, foundSpace, newBoxId, openBox, type PasskeyChange, readHeaders } from "../acts.ts";
import { passkeyStatement, readingStatement } from "../approval.ts";
import { MOST_BOXES } from "../platform.ts";
import { accountOf, type Answered, businessOf, change, DEVICE, type Device, deviceOf, emptySpaceOf, facts, INES, type Lab, LANTERN, linesIn, now, renamed, signer, spaceOf, type Stored, until, visitor } from "./lab.ts";
import { type Passkey, SITE, softPasskey } from "./passkey.ts";

const PLAIN = ["Ines", "Quintela", "Lantern", "Orchard", "Lisbon", "discovery", DEVICE];
/** Every text stored for a box, with the encrypted parts of its lines turned back from base64 too. */
const textsOf = ({ tables, objects, keys }: Stored): readonly string[] => {
  const texts = [JSON.stringify(tables), ...Object.values(objects), ...Object.values(keys)];
  return [...texts, ...texts.flatMap((t) => [...t.matchAll(/[A-Za-z0-9+/]{40,}={0,2}/g)].map(([b]) => Buffer.from(b, "base64").toString("latin1")))];
};
/** The keys of a box without its lookups', which the alarm makes whenever it comes round. */
const keysOf = ({ keys }: Stored) => Object.fromEntries(Object.entries(keys).filter(([name]) => !name.endsWith("/lookups")));

/** What a device brings when its passkey answered for these words, rightly or wrongly. */
const deviceApproved = (by: Device, statement: Approved["statement"], wrong: Parameters<Device["passkey"]["touched"]>[1] = {}): Approved => ({ passkey: by.passkey.publicKey, statement, assertion: by.passkey.touched(statement, wrong) });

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
    const whole = foundBusiness(box, ines, ines.approved, LANTERN, now());
    await refused(who.found(box, { ...whole, signature: foundBusiness(box, signer(ines.person), ines.approved, LANTERN, now()).signature }), 401, "unsigned");
    // The founding act of another box, sent here.
    await refused(who.found(box, foundBusiness(newBoxId("eu"), ines, ines.approved, LANTERN, now())), 403, "another-box");
    await refused(who.found(box, foundBusiness(box, ines, ines.approved, { ...LANTERN, country: "Portugal" }, now())), 422, "schema");
    // A founding is taken by the platform's own object and nowhere else, so no box is there that it does not know.
    await refused(who.act(box, whole), 404, "no-such-business");
    await refused(lab.send("GET", `/b/${box}/found`, { "x-lab-account": accountOf(ines.person) }), 404, "no-such-path");
    for (const id of ["eu-short", "xx-0123456789abcdef", "eu-0123456789ABCDEF"]) await refused(who.read(id, "records/venture", ines), 404, "no-such-business");
    const { tables, objects, keys, alarm } = await lab.stored(box);
    assert.deepEqual({ tables, objects, keys, alarm }, { tables: {}, objects: {}, keys: {}, alarm: false });
  });

  it("nobody reaches a box without an account, and an account alone opens nothing", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), path = `records/venture/${box}`;
    for (const account of ["", "nobody"]) {
      await refused(visitor(lab, account).found(newBoxId("eu"), foundSpace(newBoxId("eu"), ines, ines.approved, now())), 401, "no-account");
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
    const headers = { "x-lab-account": accountOf(ines.person), ...readHeaders(one.box, path, ines, now()) };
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
    const ines = signer(), space = await spaceOf(who, ines), { box } = await businessOf(who, ines);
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
    assert.deepEqual(await who.act(box, next), first);
    for (const send of [who.act, who.found]) assert.deepEqual(await send(box, act), answer);
    await refused(who.act(box, { ...renamed(box, ines, "Twice", 2), id: next.id }), 401, "unsigned");
    const forged = { ...next, signature: Buffer.from("no signature").toString("base64") };
    await refused(who.act(box, forged), 401, "unsigned");
    const other = { ...renamed(box, ines, "Twice", 2), id: next.id };
    const reused = { ...other, signature: sign(null, Buffer.from(signedBytes(other)), ines.privateKeyPem).toString("base64") };
    await refused(who.act(box, reused), 409, "id-reused");
    assert.equal(linesIn(await lab.stored(box)).held, 2);
  });

  it("a second device gets a key of its own by a touch of the passkey, and a revoked key signs and reads nothing", async () => {
    const ines = signer(), { box } = await businessOf(who, ines), phone = deviceOf(ines.person, ines.passkey, { label: "a phone" }), [old, id] = [ines, phone].map((d) => keyIdOf(d.publicKey)) as [string, string];
    await refused(who.read(box, "records/venture", phone), 403, "not-in-this-business");
    await refused(who.act(box, renamed(box, phone, "x", 1)), 401, "unsigned");
    assert.equal((await who.act(box, openBox(box, phone, phone.approved, now()))).status, 200);
    assert.equal((await who.read(box, "records/venture", phone)).status, 200);
    const key = (await who.read(box, `records/signing-key/${id}`, ines)).body.record;
    assert.deepEqual([key.value["label"], key.value["expires"], key.value["status"]], ["a phone", phone.approved.statement.until, "active"]);
    assert.equal((await who.act(box, endKeys(box, phone, [{ id: old, seen: 2 }], "the laptop was lost", now())!)).status, 200);
    await refused(who.read(box, "records/venture", ines), 401, "identity-revoked-key");
    await refused(who.act(box, renamed(box, ines, "x", 1)), 401, "key-inactive");
    // Its approval was used, and brings nothing back.
    assert.equal((await who.act(box, openBox(box, ines, ines.approved, now()))).status, 401);
    // The last device may end its own key: the passkey lets the next one in.
    assert.equal((await who.act(box, endKeys(box, phone, [{ id, seen: 2 }], "signed out", now())!)).status, 200);
    await refused(who.read(box, "records/venture", phone), 401, "identity-revoked-key");
    const next = deviceOf(ines.person, ines.passkey);
    assert.equal((await who.act(box, openBox(box, next, next.approved, now()))).status, 200);
  });

  it("a device key makes no other key, ends no passkey, and adds nobody: those take a touch of their own", async () => {
    const ines = signer(), omar = signer(), { box } = await businessOf(who, ines), at = now();
    const key = (d: Device, { public_key = d.publicKey, alg = "ed25519", by = keyIdOf(ines.publicKey), person = d.person } = {}): readonly [Asked, Asked] => {
      const id = keyIdOf(public_key), node = `signing-key/${id}`;
      return [
        { node, seen: 0, event: "propose", set: { id, holder: { kind: "person", id: person }, alg, public_key, status: "proposed", proposed_at: at } },
        { node, seen: 0, event: "activate", set: { status: "active", activated: { by, person: ines.person, at } } },
      ];
    };
    const mine = deviceOf(ines.person, ines.passkey), another = softPasskey();
    const tries: readonly (readonly [Asked, ...Asked[]])[] = [key(mine), key(omar), key(mine, { public_key: another.publicKey, alg: "webauthn" }), [key(mine)[0]], key(mine, { by: keyIdOf(ines.passkey.publicKey) })];
    for (const asked of tries) await refused(who.act(box, change(box, ines, ...asked)), 403, "step-up");
    const passkey = keyIdOf(ines.passkey.publicKey);
    await refused(who.act(box, endKeys(box, ines, [{ id: passkey, seen: 2 }], "gone", now())!), 403, "step-up");
    // The passkey itself signs no act and no read, so an answer of it is not one.
    await refused(who.act(box, { ...renamed(box, ines, "x", 1), signature: ines.approved.assertion.signature }), 401, "unsigned");
    // A record of another founder can be written. It opens nothing for them.
    assert.equal((await who.act(box, change(box, ines, { node: `founder/${omar.person}`, seen: 0, set: { id: omar.person, name: "Omar Vance", role: "co-founder", joined: null } }))).status, 200);
    await refused(who.read(box, "records/venture", omar), 403, "not-in-this-business");
    await refused(who.act(box, openBox(box, omar, omar.approved, now())), 401, "unsigned");
    // Nor does Omar's passkey let a key in under Ines's name.
    const forged = deviceOf(ines.person, omar.passkey);
    await refused(who.act(box, openBox(box, forged, forged.approved, now())), 403, "approval");
    // The opening act holds the key and nothing else.
    const phone = deviceOf(ines.person, ines.passkey), opening = openBox(box, phone, phone.approved, now());
    assert.equal(opening.events.length, 2);
    const id = keyIdOf(phone.publicKey), node = `signing-key/${id}`, { statement, assertion } = phone.approved;
    await refused(who.act(box, change(box, phone,
      { node, seen: 0, event: "propose", set: { id, holder: { kind: "person", id: ines.person }, alg: "ed25519", public_key: phone.publicKey, label: statement.device, status: "proposed", proposed_at: at, expires: statement.until, approval: { from: statement.from, ...assertion } } },
      { node, seen: 0, event: "activate", set: { status: "active", activated: { by: passkey, person: ines.person, at } } },
      { node: `venture/${box}`, seen: 1, set: { name: "Taken" } })), 403, "step-up");
    assert.equal(linesIn(await lab.stored(box)).held, 2);
  });

  /** One person with a second passkey: what the first answered about it, as every box is shown it. */
  const added = (by: Device, second: Passkey, from = Date.now()): PasskeyChange => ({ by: by.passkey.publicKey, statement: passkeyStatement("adds", second.publicKey, from), assertion: by.passkey.touched(passkeyStatement("adds", second.publicKey, from)) });
  const removed = (by: Passkey, gone: string, from = Date.now()): PasskeyChange => ({ by: by.publicKey, statement: passkeyStatement("removes", gone, from), assertion: by.touched(passkeyStatement("removes", gone, from)) });
  const idOf = (p: Passkey) => keyIdOf(p.publicKey);

  it("a second passkey is let in by a touch of the first, and then lets devices in and founds like the first", async () => {
    const ines = signer(), second = softPasskey(), space = await spaceOf(who, ines), change = added(ines, second);
    assert.equal((await who.act(space.box, changePasskeys(space.box, ines, [change], () => 0, now())!)).status, 200);
    const key = (await who.read(space.box, `records/signing-key/${idOf(second)}`, ines)).body.record.value as Record<string, unknown>;
    assert.deepEqual([key["alg"], key["status"], (key["activated"] as { by: string }).by], ["webauthn", "active", idOf(ines.passkey)]);
    // On a new computer, with the second passkey alone.
    const phone = deviceOf(ines.person, second, { label: "a phone" }), path = `records/founder-private/${ines.person}`;
    assert.equal((await who.act(space.box, openBox(space.box, phone, phone.approved, now()))).status, 200);
    assert.equal((await who.read(space.box, path, phone)).body.record.value.name, INES.name);
    // An organization founded under the second brings the whole line back to the first, which is what the account has.
    const box = newBoxId("eu");
    await refused(who.found(box, foundBusiness(box, phone, phone.approved, LANTERN, now())), 403, "approval");
    assert.equal((await who.found(box, foundBusiness(box, phone, phone.approved, LANTERN, now(), [change]))).status, 200);
    const laptop = deviceOf(ines.person, ines.passkey);
    assert.equal((await who.act(box, openBox(box, laptop, laptop.approved, now()))).status, 200, "and the first passkey opens it too");
  });

  it("nobody but a passkey that is there lets another passkey in, whatever the front or a stolen device says", async () => {
    const ines = signer(), omar = signer(), thief = softPasskey(), { box } = await businessOf(who, ines), before = linesIn(await lab.stored(box)).held;
    const good = added(ines, thief), swapped = softPasskey();
    const tries: readonly (readonly [string, PasskeyChange, string])[] = [
      ["its own word for itself", { by: thief.publicKey, statement: good.statement, assertion: thief.touched(good.statement) }, "approval"],
      ["another founder's passkey", added(omar, thief), "approval"],
      ["the first passkey's name with somebody else's touch", { ...good, assertion: thief.touched(good.statement) }, "approval"],
      ["a yes to another passkey", { ...good, statement: { ...good.statement, passkey: swapped.publicKey } }, "approval"],
      ["a yes to a device, used for a passkey", { ...good, assertion: ines.approved.assertion }, "approval"],
      ["a yes to a removal, used to add", { ...good, assertion: ines.passkey.touched({ ...good.statement, does: "removes" }) }, "approval"],
    ];
    for (const [what, change, rule] of tries) { const told = await who.act(box, changePasskeys(box, ines, [change], () => 0, now())!); assert.deepEqual([told.status, told.body.refused], [403, rule], what); }
    // The right yes, but sent by somebody the box does not know.
    await refused(who.act(box, changePasskeys(box, omar, [good], () => 0, now())!), 401, "unsigned");
    // It comes alone: nothing else changes under the touch.
    const with_ = changePasskeys(box, ines, [good], () => 0, now())!;
    assert.equal(with_.events.length, 2);
    const forged = deviceOf(ines.person, thief);
    await refused(who.act(box, openBox(box, forged, forged.approved, now())), 403, "approval");
    assert.equal(linesIn(await lab.stored(box)).held, before);
  });

  it("a box that was away hears of the second passkey later, from a device the second one let in", async () => {
    const ines = signer(), [b, c] = [softPasskey(), softPasskey()], { box } = await businessOf(who, ines);
    // Ines added B with A, and C with B, while this box could not be reached. A is lost. Only C lets her new laptop in.
    const second = added(ines, b), third = added(deviceOf(ines.person, b), c), laptop = deviceOf(ines.person, c);
    await refused(who.act(box, openBox(box, laptop, laptop.approved, now())), 403, "approval");
    await refused(who.act(box, openBox(box, laptop, laptop.approved, now(), [third])), 403, "approval");
    assert.equal((await who.act(box, openBox(box, laptop, laptop.approved, now(), [second, third]))).status, 200);
    assert.equal((await who.read(box, "records/venture", laptop)).status, 200);
  });

  it("a passkey that is removed ends the devices and assistants it let in, and nothing brings it back", async () => {
    const ines = signer(), second = softPasskey(), { box } = await businessOf(who, ines), add = added(ines, second), path = `records/venture/${box}`;
    assert.equal((await who.act(box, changePasskeys(box, ines, [add], () => 0, now())!)).status, 200);
    const phone = deviceOf(ines.person, second);
    assert.equal((await who.act(box, openBox(box, phone, phone.approved, now()))).status, 200);
    const platform = newKeyPair(), words = [{ alg: "EdDSA" }, { iss: SITE.origin, azp: "assistant-1", exp: Math.floor(Date.now() / 1000) + 600 }].map((x) => Buffer.from(JSON.stringify(x)).toString("base64url")).join(".");
    const statement = readingStatement("assistant-1", "Desk Assistant", platform.publicKey, Date.now()), shown = { statement, assertion: second.touched(statement), token: `${words}.${sign(null, Buffer.from(words), platform.privateKeyPem).toString("base64url")}` };
    const assistant = () => lab.behind(box, "GET", `/b/${box}/${path}`, { "x-naive-assistant": Buffer.from(JSON.stringify(shown)).toString("base64") });
    assert.equal((await assistant()).status, 200);
    const seen = async (p: Passkey) => (await who.read(box, `records/signing-key/${idOf(p)}`, ines)).body.record.seen, gone = await seen(second);
    // A device alone removes nothing, and neither does a yes to something else.
    await refused(who.act(box, endKeys(box, ines, [{ id: idOf(second), seen: gone }], "gone", now())!), 403, "step-up");
    await refused(who.act(box, changePasskeys(box, ines, [{ ...removed(ines.passkey, second.publicKey), assertion: add.assertion }], () => gone, now())!), 403, "approval");
    assert.equal((await who.act(box, changePasskeys(box, ines, [removed(ines.passkey, second.publicKey)], () => gone, now())!)).status, 200);
    await refused(who.read(box, path, phone), 401, "identity-expired");
    await refused(who.act(box, renamed(box, phone, "Taken", 1)), 401, "key-inactive");
    await refused(assistant(), 403, "not-in-this-business");
    const next = deviceOf(ines.person, second);
    await refused(who.act(box, openBox(box, next, next.approved, now())), 403, "approval");
    // The old yes that added it, sent again.
    assert.notEqual((await who.act(box, changePasskeys(box, ines, [add], () => 0, now())!)).status, 200);
    assert.notEqual((await who.act(box, openBox(box, next, next.approved, now(), [add]))).status, 200);
    // The last passkey stays, even by its own touch.
    const last = await seen(ines.passkey);
    await refused(who.act(box, changePasskeys(box, ines, [removed(ines.passkey, ines.passkey.publicKey)], () => last, now())!), 422, "keep-last");
    assert.equal((await who.read(box, path, ines)).status, 200);
  });

  it("the first passkey may go once there is a second, and an account's foundings follow", async () => {
    const ines = signer(), second = softPasskey(), space = await spaceOf(who, ines), add = added(ines, second), gone = removed(second, ines.passkey.publicKey), account = accountOf(ines.person);
    assert.equal((await who.act(space.box, changePasskeys(space.box, ines, [add], () => 0, now())!)).status, 200);
    const phone = deviceOf(ines.person, second);
    assert.equal((await who.act(space.box, openBox(space.box, phone, phone.approved, now()))).status, 200);
    const seen = (await who.read(space.box, `records/signing-key/${idOf(ines.passkey)}`, phone)).body.record.seen;
    assert.equal((await who.act(space.box, changePasskeys(space.box, phone, [gone], () => seen, now())!)).status, 200);
    await refused(who.read(space.box, "records/founder-private", ines), 401, "identity-expired");
    // The platform's own object hears of it, and checks it as a box does.
    const tell = (changes: readonly PasskeyChange[], of = account) => lab.behind("platform", "POST", `/accounts/${of}/passkeys`, {}, JSON.stringify({ changes }));
    const thief = softPasskey();
    await refused(tell([added(deviceOf(ines.person, thief), thief)]), 403, "approval");
    assert.equal((await tell([add, gone])).status, 200);
    assert.equal((await tell([add, gone])).status, 200, "told twice is told once");
    const [old, fresh] = [newBoxId("eu"), newBoxId("eu")];
    await refused(who.found(old, foundBusiness(old, ines, ines.approved, LANTERN, now())), 403, "approval");
    assert.equal((await who.found(fresh, foundBusiness(fresh, phone, phone.approved, LANTERN, now(), [add]))).status, 200);
  });

  it("an approval is good for the words the page showed, on the page, by the passkey, while it lasts, and for nothing else", async () => {
    const ines = signer(), { statement } = ines.approved, HOUR = 3_600_000;
    const wrong: Readonly<Record<string, Approved>> = {
      "another device's words": { ...ines.approved, statement: { ...statement, device: "Another laptop" } },
      "a longer time than was shown": { ...ines.approved, statement: { ...statement, until: new Date(Date.parse(statement.until) + 1000).toISOString() } },
      "more than twelve hours": deviceApproved(ines, { ...statement, until: new Date(Date.now() + 13 * HOUR).toISOString() }),
      "a start that is not yet": deviceApproved(ines, { ...statement, from: new Date(Date.now() + HOUR).toISOString() }),
      "an approval that ran out": deviceApproved(ines, { ...statement, from: new Date(Date.now() - 2 * HOUR).toISOString(), until: new Date(Date.now() - HOUR).toISOString() }),
      "no time at all": deviceApproved(ines, { ...statement, until: "2099-13-45T00:00:00Z" }),
      "a key made, not used": deviceApproved(ines, statement, { type: "webauthn.create" }),
      "another page": deviceApproved(ines, statement, { origin: "https://naive.example.evil.example" }),
      "a page inside another": deviceApproved(ines, statement, { crossOrigin: true }),
      "another domain": deviceApproved(ines, statement, { domain: "evil.example" }),
      "nobody was there": deviceApproved(ines, statement, { flags: 0 }),
      "nobody was checked": deviceApproved(ines, statement, { flags: 1 }),
      "another passkey": { ...ines.approved, assertion: softPasskey().touched(statement) },
      "no signature": { ...ines.approved, assertion: { ...ines.approved.assertion, signature: "AAAA" } },
    };
    for (const [what, approved] of Object.entries(wrong)) {
      const box = newBoxId("eu"), told = await who.found(box, foundSpace(box, ines, approved, now()));
      assert.ok([403, 422].includes(told.status) && ["approval", "schema"].includes(told.body.refused), `${what}: ${JSON.stringify(told)}`);
      const { tables, objects, keys } = await lab.stored(box);
      assert.deepEqual({ tables, objects, keys }, { tables: {}, objects: {}, keys: {} }, what);
    }
    // Each kind of key a passkey may have.
    for (const kind of ["P-256", "Ed25519", "RSA"] as const) assert.equal((await emptySpaceOf(who, signer(undefined, softPasskey(kind)))).answer.status, 200, kind);
  });

  it("a device key that ran out signs and reads nothing, and the passkey lets the next one in", async () => {
    const passkey = softPasskey(), brief = deviceOf(signer().person, passkey, { millis: 2_500 }), { box } = await spaceOf(who, brief), path = `records/founder-private/${brief.person}`;
    const read = await who.read(box, path, brief);
    assert.equal(read.status, 200, JSON.stringify(read.body));
    await until(() => who.read(box, path, brief), (a) => a.status === 401);
    await refused(who.read(box, path, brief), 401, "identity-expired");
    // Its own clock put back does not help.
    await refused(who.read(box, path, brief, new Date(Date.now() - 4 * 60_000).toISOString()), 401, "identity-expired");
    await refused(who.act(box, facts(box, brief, { name: "Taken" }, 1)), 401, "key-inactive");
    const next = deviceOf(brief.person, passkey);
    assert.equal((await who.act(box, openBox(box, next, next.approved, now()))).status, 200);
    assert.equal((await who.read(box, path, next)).body.record.value["name"], INES.name);
  });

  it("a person's own facts are facts, whoever sends them", async () => {
    const ines = signer(), { box } = await emptySpaceOf(who, ines);
    for (const [key, value] of [["country", "Portugal"], ["time_zone", "Lisbon"], ["name", ""], ["name", " Ines"],
      // Two letters that are no country, and names that show as nothing, backwards, or as commands to a terminal.
      ["country", "ZZ"], ["country", "UK"], ["name", "\u200b"], ["name", "\u3164"], ["name", "Ines\u202eitnavom"], ["name", "I\u001b[2J\u001b[31mnes"]] as const) await refused(who.act(box, facts(box, ines, { [key]: value })), 422, "not-a-fact");
    assert.equal((await who.act(box, facts(box, ines, { name: "Ines", country: "GB" }))).status, 200);
    // An organization's name and its founder's are held to the same.
    const omar = signer(), named = (name: string, founder: string) => { const id = newBoxId("eu"); return who.found(id, foundBusiness(id, omar, omar.approved, { name, country: "PT", founder }, now())); };
    await emptySpaceOf(who, omar);
    for (const [name, founder] of [["\u200b", "Omar"], ["Lamp\u202e Works", "Omar"], ["Lamp Works", "O\u001b[2Jmar"]] as const) await refused(named(name, founder), 422, "not-a-fact");
  });

  it("an assistant reads what its person's passkey let it read, and is refused for anything else, writing too", async () => {
    const ines = signer(), omar = signer(), { box } = await businessOf(who, ines), theirs = await businessOf(who, omar), path = `records/venture/${box}`;
    const platform = newKeyPair(), stranger = newKeyPair(), at = Date.now();
    const token = (claims: object = {}, by = platform) => {
      const words = [{ alg: "EdDSA" }, { iss: SITE.origin, azp: "assistant-1", exp: Math.floor(at / 1000) + 600, ...claims }].map((x) => Buffer.from(JSON.stringify(x)).toString("base64url")).join(".");
      return `${words}.${sign(null, Buffer.from(words), by.privateKeyPem).toString("base64url")}`;
    };
    const statement = readingStatement("assistant-1", "Desk Assistant", platform.publicKey, at), letIn = { statement, assertion: ines.passkey.touched(statement), token: token() };
    const reads = (shown: object, of = box, where = `/b/${of}/${path}`) => lab.behind(of, "GET", where, { "x-naive-assistant": Buffer.from(JSON.stringify(shown)).toString("base64") });
    const told = await reads(letIn);
    assert.deepEqual([told.status, told.body.record.value["name"]], [200, "Lantern Orchard"]);
    await refused(reads({ ...letIn, token: token({}, stranger) }), 401, "identity-bad-signature");
    await refused(reads({ ...letIn, token: token({ azp: "assistant-2" }) }), 401, "identity-bad-signature");
    await refused(reads({ ...letIn, token: token({ exp: Math.floor(at / 1000) - 1 }) }), 401, "identity-bad-signature");
    await refused(reads({ ...letIn, token: token({ iss: "https://evil.example" }) }), 401, "identity-bad-signature");
    await refused(reads({ ...letIn, statement: { ...statement, client: "assistant-2" }, token: token({ azp: "assistant-2" }) }), 403, "not-in-this-business");
    await refused(reads({ ...letIn, assertion: omar.passkey.touched(statement) }), 403, "not-in-this-business");
    const over = { ...statement, from: new Date(at - 7_200_000).toISOString(), until: new Date(at - 3_600_000).toISOString() };
    await refused(reads({ ...letIn, statement: over, assertion: ines.passkey.touched(over) }), 401, "identity-expired");
    // What let a device act lets no assistant read.
    await refused(reads({ ...letIn, statement: ines.approved.statement }), 401, "identity-malformed");
    // Ines's yes opens nothing of Omar's.
    await refused(reads(letIn, theirs.box), 403, "not-in-this-business");
    const act = renamed(box, { ...ines, ...stranger }, "Written", 1);
    await refused(lab.behind(box, "POST", `/b/${box}/acts`, { "x-naive-assistant": Buffer.from(JSON.stringify(letIn)).toString("base64") }, JSON.stringify(act)), 401, "unsigned");
    // From outside, the front does not pass such a word on: only the platform's own endpoint for assistants sends it.
    await refused(lab.send("GET", `/b/${box}/${path}`, { "x-lab-account": accountOf(ines.person), "x-naive-assistant": Buffer.from(JSON.stringify(letIn)).toString("base64") }), 401, "unnamed");
  });

  it("a front that lies about who asks is refused by the box, which reads a signature and no name", async () => {
    const ines = signer(), eve = signer(), { box } = await businessOf(who, ines), path = `records/venture/${box}`, at = `/b/${box}/${path}`;
    await emptySpaceOf(who, eve);
    await refused(lab.behind(box, "GET", at, { "x-naive-account": accountOf(ines.person), authorization: "Bearer ines" }), 401, "unnamed");
    await refused(lab.behind(box, "GET", at, { "x-naive-account": accountOf(ines.person), ...readHeaders(box, path, eve, now()) }), 403, "not-in-this-business");
    await refused(lab.behind(box, "GET", at, { "x-naive-account": accountOf(ines.person), ...readHeaders(box, path, { ...eve, person: ines.person }, now()) }), 403, "not-in-this-business");
    const act = renamed(box, eve, "Taken", 1);
    for (const lie of [act, { ...act, actor: ines.person }, renamed(box, { ...eve, person: ines.person }, "Taken", 1)]) await refused(lab.behind(box, "POST", `/b/${box}/acts`, { "x-naive-account": accountOf(ines.person) }, JSON.stringify(lie)), 401, "unsigned");
    // Nor can it found a box in Ines's name, though it says the account is hers.
    const next = newBoxId("eu"), forged = foundBusiness(next, { ...eve, person: ines.person }, ines.approved, LANTERN, now());
    await refused(lab.behind("platform", "POST", `/b/${next}/found`, { "x-naive-account": accountOf(ines.person) }, JSON.stringify(forged)), 403, "approval");
    assert.equal((await who.read(box, path, ines)).body.record.value["name"], "Lantern Orchard");
  });

  const ownSpace = async (person: string) => (await lab.behind("platform", "GET", `/accounts/${accountOf(person)}`, {})).body.space;
  it("an account has one space, founded first and by itself, and a limit on boxes", async () => {
    const ines = signer(), early = newBoxId("eu"), org = foundBusiness(early, ines, ines.approved, LANTERN, now());
    assert.equal(await ownSpace(ines.person), null);
    await refused(who.found(early, org), 409, "no-space");
    const { box } = await emptySpaceOf(who, ines);
    assert.deepEqual(await ownSpace(ines.person), { box, person: ines.person, state: "active" });
    const second = newBoxId("eu");
    await refused(who.found(second, foundSpace(second, ines, ines.approved, now())), 409, "has-space");
    // The same person through another account does not take the first one's box.
    await refused(visitor(lab, "account-other").found(box, foundSpace(box, ines, ines.approved, now())), 409, "someone-elses");
    // A stolen session has no passkey of the account's, and founds nothing in its name.
    const eve = deviceOf(ines.person, softPasskey()), hers = newBoxId("eu");
    await refused(who.found(hers, foundBusiness(hers, eve, eve.approved, LANTERN, now())), 403, "approval");
    for (let n = 1; n < MOST_BOXES; n++) assert.equal((await businessOf(who, ines)).answer.status, 200);
    await refused(businessOf(who, ines).then((o) => o.answer), 409, "too-many");
  });

  it("the platform's object ended between any two steps of a founding founds one box, listed once, whoever sends it again", async () => {
    for (let step = 1, ended = true; ended; step++) {
      const ines = signer(), box = newBoxId("eu"), act = foundSpace(box, ines, ines.approved, now());
      await lab.control("platform", { endAt: step });
      const first = await who.found(box, act).catch((e: unknown) => ({ status: 0, body: String(e) }));
      ended = (await lab.stored("platform")).endAt === null;
      await lab.control("platform", { endAt: 0 });
      assert.ok(ended || first.status === 200, `a founding with ${step} steps: ${JSON.stringify(first)}`);
      assert.equal((await until(() => who.found(box, act), (a) => a.status === 200)).body.receipt.seq, 1);
      await until(() => ownSpace(ines.person), (s) => s?.state === "active");
      const { tables } = await lab.stored("platform"), moved = (tables["moved"] ?? []).filter((m) => m["node"] === `box/${box}`).length;
      assert.deepEqual([moved, linesIn(await lab.stored(box)).held], [2, 1], `ended at step ${step}`);
      assert.ok(step < 120, "it always ends");
    }
  });

  it("a founding cut off after the box was made is finished by the platform's alarm, with nobody asking", async () => {
    const ines = signer(), box = newBoxId("eu"), act = foundSpace(box, ines, ines.approved, now());
    await lab.control(box, { r2: "down" });
    assert.equal((await who.found(box, act)).status, 503);
    assert.equal((await ownSpace(ines.person))?.state, "provisioning");
    await lab.control(box, { r2: "up" });
    // The box takes the act, and nobody tells the platform's object that it did.
    assert.equal((await lab.behind(box, "POST", `/b/${box}/found`, {}, JSON.stringify(act))).status, 200);
    await until(() => ownSpace(ines.person), (s) => s?.state === "active");
  });

  it("a founding that was never finished goes on under the same id, with a key made and approved later", async () => {
    const ines = signer(), box = newBoxId("eu");
    await lab.control(box, { r2: "down" });
    assert.equal((await who.found(box, foundSpace(box, ines, ines.approved, now()))).status, 503);
    await lab.control(box, { r2: "up" });
    const eve = deviceOf(ines.person, softPasskey()), next = deviceOf(ines.person, ines.passkey);
    await refused(who.found(box, foundSpace(box, eve, eve.approved, now())), 409, "someone-elses");
    assert.equal((await who.found(box, foundSpace(box, next, next.approved, now()))).status, 200);
    assert.deepEqual(await ownSpace(ines.person), { box, person: ines.person, state: "active" });
  });

  it("the platform's object loses its database and still knows every space, and holds nothing a person wrote", async () => {
    const ines = signer(), space = await spaceOf(who, ines), org = await businessOf(who, ines);
    await lab.control("platform", { empty: true });
    assert.deepEqual(await ownSpace(ines.person), { box: space.box, person: ines.person, state: "active" });
    const second = newBoxId("eu");
    await refused(who.found(second, foundSpace(second, ines, ines.approved, now())), 409, "has-space");
    const stored = await lab.stored("platform"), texts = textsOf(stored);
    assert.ok(JSON.stringify(stored.tables).includes(org.box));
    for (const word of PLAIN) assert.deepEqual(texts.filter((t) => t.includes(word)), [], word);
  });

  it("the object ended between any two steps of founding and of an act loses nothing told, and the act sent again is answered", async () => {
    for (let step = 1, ended = true; ended; step++) {
      const ines = signer(), box = newBoxId("eu"), act = foundBusiness(box, ines, ines.approved, LANTERN, now());
      await emptySpaceOf(who, ines);
      await lab.control(box, { endAt: step });
      const first = await who.found(box, act).catch((e: unknown) => ({ status: 0, body: String(e) }));
      ended = (await lab.stored(box)).endAt === null;
      await lab.control(box, { endAt: 0 });
      assert.ok(ended || first.status === 200, `founding with ${step} steps: ${JSON.stringify(first)}`);
      const again = await until(() => who.found(box, act), (a) => a.status === 200);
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
    const ines = signer(), phone = deviceOf(ines.person, ines.passkey), { box } = await businessOf(who, ines);
    assert.equal((await who.act(box, openBox(box, phone, phone.approved, now()))).status, 200);
    await lab.control(box, { r2: "down" });
    const revoke = endKeys(box, ines, [{ id: keyIdOf(phone.publicKey), seen: 2 }], "stolen", now())!;
    assert.equal((await who.act(box, revoke)).status, 202);
    await refused(who.act(box, renamed(box, phone, "Taken", 1)), 401, "key-inactive");
    assert.equal((await who.act(box, renamed(box, ines, "Mine", 1))).status, 202);
    await lab.control(box, { r2: "up" });
    assert.deepEqual([(await who.act(box, revoke)).body.receipt.seq, (await who.read(box, `records/venture/${box}`, ines)).status], [3, 200]);
    await until(() => who.read(box, `records/venture/${box}`, ines), (a) => a.body.record.value.name === "Mine");
  });

  it("while R2 is down a founding is refused or waits, and is never taken for a box nobody founded", async () => {
    const ines = signer(), box = newBoxId("eu"), act = foundBusiness(box, ines, ines.approved, LANTERN, now());
    await emptySpaceOf(who, ines);
    await lab.control(box, { r2: "down" });
    await refused(who.found(box, act), 503, "not-now");
    await refused(who.read(box, "records/venture", ines), 503, "not-now");
    await lab.control(box, { r2: "up" });
    assert.equal((await who.found(box, act)).status, 200);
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
    const ines = signer();
    await emptySpaceOf(who, ines);
    const [a, b] = await Promise.all([businessOf(who, ines), businessOf(who, ines, { ...LANTERN, name: "Second Orchard" })]);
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
      assert.ok(texts.length > 8 && linesIn(stored).held === (box === space.box ? 2 : 1) && Object.keys(stored.objects).length === linesIn(stored).held);
      for (const word of PLAIN) assert.deepEqual(texts.filter((t) => t.includes(word)).map((t) => t.slice(0, 200)), [], word);
    }
    // What stays in the open: ids, node names, events, times and digests.
    assert.ok(Object.values((await lab.stored(org.box)).objects)[0]?.includes(ines.person));
    assert.deepEqual(Object.keys(keysOf(await lab.stored(org.box))).sort(), [`boxes/${org.box}/keys/business`, `boxes/${org.box}/keys/person/${ines.person}`]);
  });

  it("what is about a person is encrypted under that person's key, and the rest under the business's", async () => {
    const ines = signer(), space = await spaceOf(who, ines), org = await businessOf(who, ines), theirs = `person/${ines.person}`;
    const partsOf = async (box: string) => {
      const lines = Object.entries((await lab.stored(box)).objects).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, text]): { envelope: Envelope } => JSON.parse(text));
      return lines.flatMap(({ envelope }) => envelope.events.map((e, i) => [e.kind, JSON.parse(envelope.payload).parts[i].key]));
    };
    const keys = Array.from({ length: 4 }, () => ["signing-key", "business"]);
    assert.deepEqual(await partsOf(org.box), [["venture", "business"], ["founder", theirs], ...keys]);
    assert.deepEqual(await partsOf(space.box), [["workspace-founder", theirs], ...keys, ["founder-private", theirs]]);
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

  it("two foundings of one box at once: one founds it, and the other is told it is somebody's", async () => {
    const box = newBoxId("us"), both = [signer(), signer()];
    for (const one of both) await emptySpaceOf(who, one);
    const answers = await Promise.all(both.map((s) => who.found(box, foundBusiness(box, s, s.approved, LANTERN, now()))));
    assert.deepEqual(answers.map((a) => a.status).sort(), [200, 409], JSON.stringify(answers));
    assert.equal(linesIn(await lab.stored(box)).held, 1);
    for (const one of both) await refused(who.found(box, foundSpace(box, one, one.approved, now())), 409, "someone-elses");
  });
  return cases;
};
