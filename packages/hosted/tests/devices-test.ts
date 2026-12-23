// What holds when things go wrong around one person's boxes, tried through the whole service with a real browser's passkeys: a
// second computer, a stolen file, a stolen key, a front that lies, a passkey's approval that ran out, a founding cut at any
// step, a database that is lost, and two founders at once (EE-342, EE-344, EE-363).
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { keyIdOf, newKeyPair } from "../../naive/src/core/signing.ts";
import { type Approved, foundBusiness, foundSpace, newBoxId, openBox, readHeaders, signedAct, type Signer } from "../../naive/src/interfaces/hosted/acts.ts";
import { actsStatement } from "../../naive/src/interfaces/hosted/approval.ts";
import { softPasskey } from "../../naive/src/interfaces/hosted/tests/passkey.ts";
import { actsIn, ADA, addsPasskey, behind, boxesOf, calls, type Computer, cuts, type Device, keptOn, mailCount, meOf, naive, newComputer, newDevice, oneWorld, personTest, provesMailbox, readsIn, sessionOf, sessionPath, signerOf, signsUp, skipsSecond, storedFor, usesPasskey, valueIn, type Who, world } from "./person.ts";

oneWorld();
const now = (): string => new Date().toISOString();
const person = (name: string, more: Partial<Who> = {}): Who => ({ ...ADA, address: `${name.toLowerCase()}@example.com`, name: `${name} Example`, organization: `${name}'s Works`, ...more });
const says = async (computer: Computer, ...args: string[]): Promise<string> => { const t = naive(world(), computer, ...args); assert.equal(await t.ends(), 0, t.screen()); return t.screen(); };
const saysNo = async (computer: Computer, ...args: string[]): Promise<string> => { const t = naive(world(), computer, ...args); assert.equal(await t.ends(), 1, t.screen()); return t.screen(); };
const renames = (box: string, by: Signer, name: string, seen: number) => signedAct(box, by, [{ node: `venture/${box}`, seen, set: { name } }], now());
const site = () => ({ origin: world().platform.origin, domain: "localhost" });
/** What somebody who is not at the page can make: a key, and an approval by a passkey of their own. */
const madeUp = (id: string, millis?: number): { by: Signer; approved: Approved } => {
  const pair = newKeyPair(), passkey = softPasskey(), full = actsStatement(pair.publicKey, "a Mac", Date.now()), statement = millis === undefined ? full : { ...full, until: new Date(Date.now() + millis).toISOString() };
  return { by: { person: id, publicKey: pair.publicKey, privateKeyPem: pair.privateKeyPem }, approved: { passkey: passkey.publicKey, statement, assertion: passkey.touched(statement, site()) } };
};
const signsInAgain = async (who: Who, device: Device, computer = newComputer()): Promise<Computer> => {
  const terminal = naive(world(), computer, "sign-in");
  await provesMailbox(world(), terminal, who.address);
  await usesPasskey(terminal, device);
  await terminal.sees(`Welcome, ${who.name}.`);
  assert.equal(await terminal.ends(), 0);
  return computer;
};

personTest("two founders at once: each has their own boxes, and nothing of one is in the other's", async () => {
  const [ada, bea] = [person("Ada"), person("Bea", { country: "FR", zone: "Europe/Paris", region: "eu" })];
  const [a, b] = await Promise.all([signsUp(world(), ada), signsUp(world(), bea)]);
  const [adas, beas] = [await boxesOf(world(), a.computer), await boxesOf(world(), b.computer)];
  assert.equal(new Set([adas.space, beas.space, ...adas.organizations, ...beas.organizations]).size, 4);
  assert.deepEqual([adas.space.slice(0, 2), beas.space.slice(0, 2)], ["us", "eu"]);
  const eve = await signerOf(world(), b.computer), session = sessionOf(b.computer)!;
  for (const box of [adas.space, ...adas.organizations]) {
    // Bea's own key, her own session, and Ada's box.
    assert.equal((await readsIn(world(), box, "records/signing-key", eve, session)).body["refused"], "not-in-this-business");
    assert.equal((await actsIn(world(), box, openBox(box, eve, keptOn(b.computer).approved, now()), session)).status, 401);
    assert.match(await saysNo(b.computer, "records", "signing-key", "--in", box), /\S/);
  }
  assert.doesNotMatch(await says(b.computer, "whoami"), /Ada/);
  // No organization's box says that its founder has a space, or another organization.
  const org = await storedFor(world(), adas.organizations[0]!);
  assert.equal(JSON.stringify(org).includes(adas.space), false);
});

personTest("a second computer signs in with the same passkey and gets a key of its own, and signing out ends only that one", async () => {
  const cora = person("Cora"), { computer: first, device } = await signsUp(world(), cora), phone = await newDevice(world(), "phone");
  await phone.give(await device.passkeys());
  const second = await signsInAgain(cora, phone), { space, organizations: [org] } = await boxesOf(world(), first);
  assert.notEqual(keptOn(first).public_key, keptOn(second).public_key);
  assert.deepEqual(await boxesOf(world(), second), await boxesOf(world(), first));
  const active = async (of: Computer, box: string) => ((await readsIn(world(), box, "records/signing-key", await signerOf(world(), of), sessionOf(of)!)).body["records"] as { value: Record<string, unknown> }[]).map((r) => `${r.value["alg"]} ${r.value["status"]}`).sort();
  for (const box of [space, org!]) assert.deepEqual(await active(first, box), ["ed25519 active", "ed25519 active", "webauthn active"]);
  assert.match(await says(first, "sign-out"), /Signed out here/);
  for (const box of [space, org!]) assert.deepEqual(await active(second, box), ["ed25519 active", "ed25519 revoked", "webauthn active"]);
  assert.match(await says(second, "whoami"), /Cora's Works/);
});

personTest("a stolen session without the device's key reads nothing, writes nothing and founds nothing", async () => {
  const dora = person("Dora"), { computer } = await signsUp(world(), dora), { person: id, space, organizations: [org] } = await boxesOf(world(), computer), stolen = sessionOf(computer)!;
  const thief = madeUp(id);
  for (const box of [space, org!]) {
    assert.equal((await calls(world(), `/b/${box}/records/founder-private/${id}`, { session: stolen })).body["refused"], "unnamed");
    assert.equal((await readsIn(world(), box, "records/signing-key", thief.by, stolen)).body["refused"], "not-in-this-business");
    assert.equal((await actsIn(world(), box, openBox(box, thief.by, thief.approved, now()), stolen)).body["refused"], "approval");
    // The approval Ada's own device holds is not a secret of the session's, and it is good for that device's key only.
    assert.equal((await actsIn(world(), box, openBox(box, thief.by, keptOn(computer).approved, now()), stolen)).body["refused"], "approval");
  }
  assert.equal((await actsIn(world(), org!, renames(org!, thief.by, "Taken", 1), stolen)).body["refused"], "unsigned");
  const next = newBoxId("us");
  assert.equal((await actsIn(world(), next, foundSpace(next, thief.by, thief.approved, now()), stolen, "found")).body["refused"], "has-space");
  assert.equal((await actsIn(world(), next, foundBusiness(next, thief.by, thief.approved, { name: "Taken", country: "US", founder: "Dora" }, now()), stolen, "found")).body["refused"], "approval");
  // It may ask for the page, which still needs the passkey.
  const page = await calls(world(), "/v1/me/device", { session: stolen, body: { key: thief.by.publicKey, device: "a Mac" } });
  assert.equal(page.status, 200);
  assert.deepEqual((await calls(world(), "/v1/sign-up/collect", { body: { device: page.body["device"] } })).body, { state: "waiting" });
  assert.match(await says(computer, "whoami"), /Dora's Works/);
});

personTest("a stolen device key without a session, or without the passkey's approval, or after it ran out, does nothing", async () => {
  const { computer } = await signsUp(world(), person("Elsa")), { person: id, space, organizations: [org] } = await boxesOf(world(), computer), by = await signerOf(world(), computer);
  assert.equal((await calls(world(), `/b/${space}/records/founder-private/${id}`, { headers: readHeaders(space, `records/founder-private/${id}`, by, now()) })).status, 401);
  assert.equal((await calls(world(), `/b/${org}/acts`, { body: renames(org!, by, "Taken", 1) })).status, 401);
  // A key on a disk that no passkey let in, in the hands of somebody with the session too.
  const session = sessionOf(computer)!, { by: bare } = madeUp(id);
  assert.equal((await actsIn(world(), org!, renames(org!, bare, "Taken", 1), session)).body["refused"], "unsigned");
  assert.equal((await readsIn(world(), org!, "records/venture", bare, session)).body["refused"], "not-in-this-business");

  // Finn founds his own space with a program of his, whose passkey says two seconds.
  const finn = person("Finn"), theirs = newComputer(), terminal = naive(world(), theirs, "sign-up");
  await provesMailbox(world(), terminal, finn.address);
  await addsPasskey(terminal, await newDevice(world()));
  await terminal.sees("eu or us?"); await terminal.closes();
  const short = madeUp("p-finn0001", 2_500), box = newBoxId("eu"), his = sessionOf(theirs)!;
  assert.equal((await actsIn(world(), box, foundSpace(box, short.by, short.approved, now()), his, "found")).status, 200);
  assert.equal((await readsIn(world(), box, "records/signing-key", short.by, his)).status, 200);
  await new Promise((r) => setTimeout(r, 2_600));
  assert.equal((await readsIn(world(), box, "records/signing-key", short.by, his)).body["refused"], "identity-expired");
  const says = signedAct(box, short.by, [{ node: "founder-private/p-finn0001", seen: 0, set: { private: true, id: "p-finn0001", name: "Finn" } }], now());
  assert.equal((await actsIn(world(), box, says, his)).body["refused"], "key-inactive");
  assert.equal((await actsIn(world(), box, openBox(box, short.by, short.approved, now()), his)).status, 401);
});

personTest("after twelve hours the passkey is asked again, with nothing mailed and nothing typed, and a file that claims more time gets none", async () => {
  const { computer, device } = await signsUp(world(), person("Gita")), old = keptOn(computer), mails = await mailCount(world(), "gita@example.com");
  const edited = (until: string) => writeFileSync(sessionPath(computer), JSON.stringify({ ...old, approved: { ...old.approved, statement: { ...old.approved.statement, until } } }));
  edited(new Date(Date.now() - 1000).toISOString());
  const terminal = naive(world(), computer, "whoami");
  await terminal.sees("they are over");
  await terminal.sees("Waiting for your passkey.");
  await usesPasskey(terminal, device);
  assert.equal(await terminal.ends(), 0);
  assert.match(terminal.screen(), /Gita's Works/);
  assert.equal(await mailCount(world(), "gita@example.com"), mails);
  assert.notEqual(keptOn(computer).public_key, old.public_key);
  assert.equal((await calls(world(), "/v1/me", { session: old.session })).status, 401, "the sign-in it replaced is ended");
  // The passkey approved a moment, and the box reads it from what the passkey signed.
  const fresh = keptOn(computer), longer = { ...fresh.approved, statement: { ...fresh.approved.statement, until: new Date(Date.now() + 30 * 86_400_000).toISOString() } }, { space } = await boxesOf(world(), computer);
  const pair = await signerOf(world(), computer), path = `signing-key/${keyIdOf(fresh.public_key)}`;
  assert.notEqual((await actsIn(world(), space, openBox(space, pair, longer, now()), fresh.session)).status, 200);
  assert.equal((await valueIn(world(), space, path, pair, fresh.session) as { expires: string }).expires, fresh.approved.statement.until);
});

personTest("a front that says somebody else is asking is caught by the box", async () => {
  const { computer } = await signsUp(world(), person("Hana")), { computer: other } = await signsUp(world(), person("Iris"));
  const { person: id, space, organizations: [org] } = await boxesOf(world(), computer), account = (await meOf(world(), sessionOf(computer)!)).account, eve = await signerOf(world(), other);
  const path = `/b/${space}/records/founder-private/${id}`, as = { "x-naive-account": account, authorization: `Bearer ${sessionOf(computer)}` };
  assert.equal((await behind(world(), space, "GET", path, as)).body["refused"], "unnamed");
  assert.equal((await behind(world(), space, "GET", path, { ...as, ...readHeaders(space, `records/founder-private/${id}`, eve, now()) })).body["refused"], "not-in-this-business");
  assert.equal((await behind(world(), space, "GET", path, { ...as, ...readHeaders(space, `records/founder-private/${id}`, { ...eve, person: id }, now()) })).body["refused"], "not-in-this-business");
  assert.equal((await behind(world(), org!, "POST", `/b/${org}/acts`, as, renames(org!, { ...eve, person: id }, "Taken", 1))).body["refused"], "unsigned");
  const next = newBoxId("us"), forged = foundBusiness(next, { ...eve, person: id }, keptOn(computer).approved, { name: "Taken", country: "US", founder: "Hana" }, now());
  assert.equal((await behind(world(), "platform", "POST", `/b/${next}/found`, as, forged)).body["refused"], "approval");
});

personTest("a sign-up whose boxes end at every step, and whose storage goes away, is picked up and founds each box once", async () => {
  const jade = person("Jade"), computer = newComputer(), device = await newDevice(world()), start = () => naive(world(), computer, "sign-up");
  let terminal = start();
  await provesMailbox(world(), terminal, jade.address);
  await addsPasskey(terminal, device);
  await terminal.sees("eu or us?");
  // The platform's own object ends at one step after the next, and the command line sends the same founding again by itself.
  await cuts(world(), "platform", { endAt: 6 });
  terminal.types("us");
  await terminal.sees("What is your name?"); terminal.types(jade.name);
  await terminal.sees("Which country do you live in?");
  const { space } = await meOf(world(), sessionOf(computer)!);
  // The space's storage goes away. The answer is kept by the box, and the person is told to come back.
  await cuts(world(), space!.box, { r2: "down" });
  terminal.types("US");
  await terminal.sees("Naive is slow to answer just now. Still trying.");
  await terminal.sees("run the command again and it goes on where you stopped");
  assert.equal(await terminal.ends(), 2);

  // A box shows only what is stored for good, so the question comes again, and the same answer over the one that waited is no
  // conflict.
  terminal = start();
  await terminal.sees("Which country do you live in?");
  await cuts(world(), space!.box, { r2: "up" });
  terminal.types("US");
  await terminal.sees("Which time zone are you in?");
  await cuts(world(), space!.box, { endAt: 4 });
  terminal.types("");
  await terminal.sees("What is your organization called?");
  await cuts(world(), "platform", { endAt: 9 });
  terminal.types(jade.organization);
  await skipsSecond(terminal);
  await terminal.sees("Welcome, Jade Example. Jade's Works is ready.");
  assert.equal(await terminal.ends(), 0);
  const { organizations } = await boxesOf(world(), computer);
  assert.equal(organizations.length, 1);
  assert.equal((await storedFor(world(), organizations[0]!)).tables["line"]!.length, 1);
});

personTest("every object loses its database, and the person's records come back from R2 before anyone is answered", async () => {
  const { computer } = await signsUp(world(), person("Kira")), { space, organizations: [org] } = await boxesOf(world(), computer), before = await says(computer, "whoami");
  for (const object of [space, org!, "platform"]) await cuts(world(), object, { empty: true });
  assert.equal(await says(computer, "whoami"), before);
  // While the lines cannot be fetched back nobody is answered, and the command line waits for them as it does for an act.
  await cuts(world(), space, { r2: "down", empty: true });
  const terminal = naive(world(), computer, "whoami");
  await terminal.sees("Naive is slow to answer just now. Still trying.");
  await cuts(world(), space, { r2: "up" });
  assert.equal(await terminal.ends(), 0);
  assert.match(terminal.screen(), /Kira's Works/);
});

personTest("signing out everywhere ends every device's key in every box, and a copied file opens nothing after", async () => {
  const lena = person("Lena"), { computer: lost, device } = await signsUp(world(), lena), copy = readFileSync(sessionPath(lost), "utf8"), { space, organizations: [org] } = await boxesOf(world(), lost), by = await signerOf(world(), lost);
  const kept = await signsInAgain(lena, device);
  assert.match(await says(kept, "sign-out", "--everywhere"), /Signed out everywhere/);
  writeFileSync(sessionPath(lost), copy);
  assert.match(await saysNo(lost, "whoami"), /not signed in here/);
  // Even with a session of somebody else's to come through the front with.
  const { computer: other } = await signsUp(world(), person("Mona"));
  for (const box of [space, org!]) {
    assert.equal((await readsIn(world(), box, "records/signing-key", by, sessionOf(other)!)).body["refused"], "identity-revoked-key");
    assert.equal((await actsIn(world(), box, openBox(box, by, (JSON.parse(copy) as { approved: Approved }).approved, now()), sessionOf(other)!)).status, 401);
  }
  assert.equal(await valueIn(world(), space, "founder-private/x", by, sessionOf(other)!), "identity-revoked-key");
  // The passkey still lets the next device in.
  await signsInAgain(lena, device);
});

personTest("a page opened for a key is for that key alone", async () => {
  const { computer, device } = await signsUp(world(), person("Nela"));
  const pair = newKeyPair(), session = sessionOf(computer)!, asked = (await calls(world(), "/v1/me/device", { session, body: { key: pair.publicKey, device: "a Mac" } })).body as { page: string; device: string; code: string; statement: Approved["statement"] };
  await device.page.goto(asked.page);
  await device.page.getByLabel("The code").fill(asked.code);
  await device.page.getByRole("button", { name: "Go on" }).click();
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  await device.page.getByRole("heading", { name: "Done" }).waitFor();
  const { approved } = (await calls(world(), "/v1/sign-up/collect", { body: { device: asked.device } })).body as { approved: Omit<Approved, "statement"> };
  const { person: id, space } = await boxesOf(world(), computer), other = madeUp(id).by;
  assert.equal((await actsIn(world(), space, openBox(space, other, { ...approved, statement: { ...asked.statement, key: other.publicKey } }, now()), session)).body["refused"], "approval");
  assert.equal((await actsIn(world(), space, openBox(space, { person: id, publicKey: pair.publicKey, privateKeyPem: pair.privateKeyPem }, { ...approved, statement: asked.statement }, now()), session)).status, 200);
  assert.equal((await calls(world(), "/v1/sign-up/collect", { body: { device: asked.device } })).status, 422, "it is collected once");
});
