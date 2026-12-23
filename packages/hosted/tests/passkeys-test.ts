// A person's passkeys after the first: a second one is offered and added, listed and removed, every box hears of it by a
// passkey it already knows, and nobody else adds one or takes one away (B12 5.5, D13, EE-342, EE-363).
import assert from "node:assert/strict";
import { keyIdOf, newKeyPair } from "../../naive/src/core/signing.ts";
import { type Approved, changePasskeys, foundBusiness, newBoxId, openBox, type PasskeyChange } from "../../naive/src/interfaces/hosted/acts.ts";
import { actsStatement, challengeOf, passkeyStatement } from "../../naive/src/interfaces/hosted/approval.ts";
import { softPasskey } from "../../naive/src/interfaces/hosted/tests/passkey.ts";
import { markOf } from "../../naive/src/interfaces/sign-up/contract.ts";
import { newAssistant } from "./assistant.ts";
import { actsIn, ADA, addsPasskey, addsSecond, behind, boxesOf, calls, type Computer, cuts, type Device, keptOn, meOf, naive, newComputer, newDevice, oneWorld, opensPage, personTest, provesMailbox, readsIn, reads, saysGone, sessionOf, signerOf, signsUp, skipsSecond, type Terminal, trouble, usesPasskey, type Who, world } from "./person.ts";

oneWorld();
const now = (): string => new Date().toISOString();
const person = (name: string, more: Partial<Who> = {}): Who => ({ ...ADA, address: `${name.toLowerCase()}@example.com`, name: `${name} Example`, organization: `${name}'s Works`, ...more });
const says = async (computer: Computer, ...args: string[]): Promise<string> => { const t = naive(world(), computer, ...args); assert.equal(await t.ends(), 0, t.screen()); return t.screen(); };
const saysNo = async (computer: Computer, ...args: string[]): Promise<string> => { const t = naive(world(), computer, ...args); assert.equal(await t.ends(), 1, t.screen()); return t.screen(); };
const marks = async (computer: Computer): Promise<readonly string[]> => [...(await says(computer, "passkey", "list")).matchAll(/^(\S+) {2}added/gm)].map((m) => m[1]!);
const adds = async (computer: Computer, fresh: Device, had: Device): Promise<string> => {
  const terminal = naive(world(), computer, "passkey", "add"), mark = await addsSecond(terminal, fresh, had);
  await terminal.sees("Your new passkey opens your account from now on.");
  assert.equal(await terminal.ends(), 0, terminal.screen());
  return mark;
};
const removes = async (computer: Computer, mark: string, by: Device): Promise<Terminal> => {
  const terminal = naive(world(), computer, "passkey", "remove", mark);
  assert.ok((await saysGone(terminal, by)).includes(mark));
  await terminal.sees("That passkey is removed.");
  assert.equal(await terminal.ends(), 0, terminal.screen());
  return terminal;
};
const signsIn = async (who: Who, device: Device, computer = newComputer()): Promise<Computer> => {
  const terminal = naive(world(), computer, "sign-in");
  await provesMailbox(world(), terminal, who.address);
  await usesPasskey(terminal, device);
  await terminal.sees(`Welcome, ${who.name}.`);
  assert.equal(await terminal.ends(), 0);
  return computer;
};
/** The passkeys a box holds, with their status. */
const inBox = async (of: Computer, box: string): Promise<readonly string[]> => ((await readsIn(world(), box, "records/signing-key", await signerOf(world(), of), sessionOf(of)!)).body["records"] as { value: Record<string, unknown> }[]).filter((r) => r.value["alg"] === "webauthn").map((r) => String(r.value["status"])).sort();
const changesOf = async (computer: Computer): Promise<readonly PasskeyChange[]> => (await calls(world(), "/v1/me", { session: sessionOf(computer)! })).body["changes"] as readonly PasskeyChange[];

personTest("a second passkey is offered at sign-up with the reason, it is added there, and then either opens the account", async () => {
  const noa = person("Noa"), computer = newComputer(), [laptop, phone] = [await newDevice(world()), await newDevice(world(), "phone")];
  const terminal = naive(world(), computer, "sign-up");
  await provesMailbox(world(), terminal, noa.address);
  await addsPasskey(terminal, laptop);
  await terminal.sees("eu or us?"); terminal.types("");
  await terminal.sees("What is your name?"); terminal.types(noa.name);
  await terminal.sees("Which country do you live in?"); terminal.types("");
  await terminal.sees("Which country do you live in?"); terminal.types("US");
  await terminal.sees("Which time zone are you in?"); terminal.types("");
  await terminal.sees("What is your organization called?"); terminal.types(noa.organization);
  await terminal.sees(/Add a second passkey now[^?]*\? If you lose the only one you have, you lose this account, because there is no other way back yet\./);
  terminal.types("yes");
  const second = await addsSecond(terminal, phone, laptop);
  await terminal.sees("Welcome, Noa Example.");
  assert.equal(await terminal.ends(), 0);
  const listed = await marks(computer);
  assert.equal(listed.length, 2);
  assert.equal(listed[1], second);
  const { space, organizations: [org] } = await boxesOf(world(), computer);
  for (const box of [space, org!]) assert.deepEqual(await inBox(computer, box), ["active", "active"]);
  // The phone alone, on a computer that never saw the laptop's passkey.
  const other = await signsIn(noa, phone);
  assert.match(await says(other, "whoami"), /Noa's Works/);
  // Offered once: with two passkeys the question does not come.
  assert.doesNotMatch(await says(computer, "sign-up"), /second passkey/);
});

personTest("the same device is not taken for a second passkey", async () => {
  const { computer, device } = await signsUp(world(), person("Oda")), terminal = naive(world(), computer, "passkey", "add");
  await terminal.sees("Waiting for your passkey.");
  await opensPage(terminal, device);
  await device.page.getByRole("button", { name: "Add a passkey" }).click();
  assert.match(await trouble(device.page), /has a passkey for this account already\. Use another device, or a security key\./);
  await terminal.closes();
  assert.equal((await marks(computer)).length, 1);
});

personTest("a new passkey that no earlier one said yes to counts for nothing, and neither does one its owner says no to", async () => {
  const who = person("Pia"), { computer, device } = await signsUp(world(), who), fresh = await newDevice(world());
  let terminal = naive(world(), computer, "passkey", "add");
  await terminal.sees("Waiting for your passkey.");
  await opensPage(terminal, fresh);
  await fresh.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(fresh.page, "Is the new passkey yours?");
  // It is asked for itself, and cannot say yes to itself.
  await fresh.page.getByRole("button", { name: "Use my passkey" }).click();
  assert.match(await trouble(fresh.page), /No passkey was used|does not know that passkey/);
  await terminal.closes();
  assert.equal((await marks(computer)).length, 1);
  const thief = naive(world(), newComputer(), "sign-in");
  await provesMailbox(world(), thief, who.address);
  await usesPasskey(thief, fresh);
  assert.match(await trouble(fresh.page), /No passkey was used|does not know that passkey/);
  await thief.closes();

  terminal = naive(world(), computer, "passkey", "add");
  await terminal.sees("Waiting for your passkey.");
  await opensPage(terminal, fresh);
  await fresh.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(fresh.page, "Is the new passkey yours?");
  await opensPage(terminal, device);
  await reads(device.page, "Is the new passkey yours?");
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  await terminal.sees("Did you make it yourself"); terminal.types("no");
  await terminal.sees("that passkey was thrown away");
  assert.equal(await terminal.ends(), 1);
  assert.equal((await marks(computer)).length, 1);
  assert.deepEqual(await changesOf(computer), []);
});

personTest("removing a passkey ends every sign-in and every assistant it let in, in every box, and the other one stays", async () => {
  const who = person("Rae"), { computer, device } = await signsUp(world(), who), phone = await newDevice(world(), "phone"), second = await adds(computer, phone, device);
  const theirs = await signsIn(who, phone), copy = keptOn(theirs), { space, organizations: [org] } = await boxesOf(world(), computer), by = await signerOf(world(), theirs);
  // An assistant that the phone's passkey let in.
  const assistant = await newAssistant(world(), "Desk Assistant");
  await phone.page.goto((await assistant.connects())!);
  await phone.page.getByRole("button", { name: "Use my passkey" }).click();
  await reads(phone.page, "Let this assistant in?");
  await phone.page.locator("#allow-until").filter({ hasText: /./ }).waitFor();
  await phone.page.getByRole("button", { name: "Let it in" }).click();
  await assistant.isLetIn();
  assert.equal((await assistant.uses("who_am_i") as Record<string, unknown>)["name"], who.name);

  await removes(computer, second, device);
  assert.equal((await calls(world(), "/v1/me", { session: copy.session })).status, 401, "its session is ended");
  for (const box of [space, org!]) {
    assert.deepEqual(await inBox(computer, box), ["active", "revoked"]);
    // The key it let in, sent through a session that still stands.
    assert.equal((await readsIn(world(), box, "records/signing-key", by, sessionOf(computer)!)).status, 401);
    assert.equal((await actsIn(world(), box, openBox(box, by, copy.approved, now()), sessionOf(computer)!)).status, 401);
  }
  assert.notEqual(await assistant.connects(), undefined, "the assistant is sent back to the person");
  await assistant.quits();
  // The removed passkey opens nothing, and the one that stayed does.
  const again = naive(world(), newComputer(), "sign-in");
  await provesMailbox(world(), again, who.address);
  await usesPasskey(again, phone);
  assert.match(await trouble(phone.page), /No passkey was used|does not know that passkey/);
  await again.closes();
  await signsIn(who, device);
});

personTest("the last passkey stays, and so does the one that let this computer in; a mark nobody has is refused", async () => {
  const { computer, device } = await signsUp(world(), person("Sal")), [first = ""] = await marks(computer);
  assert.match(await saysNo(computer, "passkey", "remove", first), /your only passkey, so it stays/);
  assert.match(await saysNo(computer, "passkey", "remove", "AAAA-AAAA"), /no passkey with that mark/);
  await adds(computer, await newDevice(world()), device);
  assert.match(await saysNo(computer, "passkey", "remove", first), /That passkey let this computer in\. Run naive sign-out and naive sign-in, use another passkey/);
  assert.equal((await marks(computer)).length, 2);
});

personTest("the first passkey may go when a second one is there, and a new box still knows the person by the one that is left", async () => {
  const who = person("Tia"), { computer, device } = await signsUp(world(), { ...who, organization: "later" }), [first = ""] = await marks(computer), phone = await newDevice(world());
  await adds(computer, phone, device);
  const theirs = await signsInLater(who, phone);
  await removes(theirs, first, phone);
  assert.equal((await calls(world(), "/v1/me", { session: sessionOf(computer)! })).status, 401, "what the first one let in is ended");
  // The organization is founded now, and its box takes the passkey that is left by the chain from the first.
  const terminal = naive(world(), theirs, "sign-up");
  await terminal.sees("What is your organization called?"); terminal.types(who.organization);
  await skipsSecond(terminal);
  await terminal.sees("Tia's Works is ready.");
  assert.equal(await terminal.ends(), 0, terminal.screen());
  await says(theirs, "whoami");
  const { space, organizations: [org] } = await boxesOf(world(), theirs);
  for (const box of [space, org!]) assert.deepEqual(await inBox(theirs, box), ["active", "revoked"]);
});
const signsInLater = async (who: Who, device: Device): Promise<Computer> => {
  const computer = newComputer(), terminal = naive(world(), computer, "sign-in");
  await provesMailbox(world(), terminal, who.address);
  await usesPasskey(terminal, device);
  await terminal.sees("What is your organization called?"); terminal.types("later");
  await terminal.sees(`Welcome, ${who.name}.`);
  assert.equal(await terminal.ends(), 0, terminal.screen());
  return computer;
};

personTest("a box that was away hears of the second passkey later, and of a removal too, from whatever command comes next", async () => {
  const who = person("Una"), { computer, device } = await signsUp(world(), who), phone = await newDevice(world()), { space, organizations: [org] } = await boxesOf(world(), computer);
  await cuts(world(), org!, { r2: "down" });
  const terminal = naive(world(), computer, "passkey", "add"), second = await addsSecond(terminal, phone, device);
  await terminal.sees(`Not told of your passkeys yet: ${org}`);
  assert.equal(await terminal.ends(), 0, "the passkey is added all the same");
  assert.deepEqual(await inBox(computer, space), ["active", "active"]);
  await cuts(world(), org!, { r2: "up" });
  // The phone opens the box that never heard of it, by the chain it brings.
  const theirs = await signsIn(who, phone);
  assert.match(await says(theirs, "whoami"), /Una's Works/);
  assert.deepEqual(await inBox(computer, org!), ["active", "active"]);

  await cuts(world(), org!, { r2: "down" });
  const goes = naive(world(), computer, "passkey", "remove", second);
  await goes.sees("Waiting for your passkey.");
  await opensPage(goes, device);
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  await goes.sees(`Not told of your passkeys yet: ${org}`);
  await goes.ends();
  await cuts(world(), org!, { r2: "up" });
  assert.equal((await calls(world(), "/v1/me", { session: sessionOf(theirs) ?? "" })).status, 401, "its session is over at once all the same");
  await says(computer, "whoami");
  assert.deepEqual(await inBox(computer, org!), ["active", "revoked"]);
});

personTest("a box takes a passkey on nobody's word: not the front's, not a stolen session's, not a passkey's of somebody else", async () => {
  const { computer } = await signsUp(world(), person("Vic")), { person: id, space, organizations: [org] } = await boxesOf(world(), computer), session = sessionOf(computer)!, by = await signerOf(world(), computer);
  const site = { origin: world().platform.origin, domain: "localhost" }, mine = softPasskey(), other = softPasskey(), pair = newKeyPair(), thief = { person: id, publicKey: pair.publicKey, privateKeyPem: pair.privateKeyPem };
  const statement = passkeyStatement("adds", mine.publicKey, Date.now()), forged: PasskeyChange = { by: other.publicKey, statement, assertion: other.touched(statement, site) };
  // It says that the person's own passkey approved it, and the answer is not that passkey's.
  const lied: PasskeyChange = { ...forged, by: keptOn(computer).approved.passkey };
  const acts = actsStatement(pair.publicKey, "a Mac", Date.now()), approved: Approved = { passkey: mine.publicKey, statement: acts, assertion: mine.touched(acts, site) };
  for (const box of [space, org!]) for (const change of [forged, lied]) {
    assert.equal((await actsIn(world(), box, changePasskeys(box, by, [change], () => 0, now())!, session)).body["refused"], "approval");
    assert.equal((await actsIn(world(), box, openBox(box, thief, approved, now(), [change]), session)).body["refused"], "approval");
  }
  assert.deepEqual(await inBox(computer, space), ["active"]);
  // The platform's own object, which founds boxes, is told by a front that lies, and keeps the passkeys it had.
  const { account } = await meOf(world(), session);
  for (const change of [forged, lied]) assert.equal((await behind(world(), "platform", "POST", `/accounts/${account}/passkeys`, {}, { changes: [change] })).body["refused"], "approval");
  const next = newBoxId("us");
  assert.equal((await actsIn(world(), next, foundBusiness(next, thief, approved, { name: "Taken", country: "US", founder: "Vic" }, now(), [forged]), session, "found")).body["refused"], "approval");
  // A stolen session may ask for the page, and gets no further than the code and a passkey that counts.
  const page = (await calls(world(), "/v1/me/passkeys", { session, body: { does: "adds" } })).body as { page: string; code: string };
  const touches = await calls(world(), "/passkey/touch/options", { body: { link: page.page.split("#")[1], typed: page.code }, headers: { origin: world().platform.origin } });
  assert.equal(touches.status, 422, "there is nothing to say yes to yet");
  assert.match(await says(computer, "whoami"), /Vic's Works/);
});

personTest("a passkey that a stolen one let into a box behind the account's back is found and said when the stolen one goes", async () => {
  const who = person("Zed"), { computer, device: stolen } = await signsUp(world(), who), mine = await newDevice(world()), [first = ""] = await marks(computer);
  await adds(computer, mine, stolen);
  const theirs = await signsIn(who, mine), { organizations: [org] } = await boxesOf(world(), computer), by = await signerOf(world(), computer), session = sessionOf(computer)!;
  // The thief has the first passkey, opens the page with it, and has it approve a passkey of the thief's own, for one box alone.
  const planted = softPasskey(), statement = passkeyStatement("adds", planted.publicKey, Date.now());
  await stolen.page.goto(`${world().platform.origin}/passkey`);
  const answer = await stolen.page.evaluate(async (challenge) => {
    const of = (text: string) => Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
    const { credentials } = navigator as unknown as { credentials: { get: (o: unknown) => Promise<{ toJSON: () => { response: { clientDataJSON: string; authenticatorData: string; signature: string } } }> } };
    const { response } = (await credentials.get({ publicKey: { challenge: of(challenge), rpId: "localhost", userVerification: "required" } })).toJSON();
    return { client_data: response.clientDataJSON, authenticator_data: response.authenticatorData, signature: response.signature };
  }, challengeOf(statement));
  const change: PasskeyChange = { by: keptOn(computer).approved.passkey, statement, assertion: answer };
  assert.equal((await actsIn(world(), org!, changePasskeys(org!, by, [change], () => 0, now())!, session)).status, 200, "the box checked a passkey it knows, and cannot tell who held it");
  const said = (await removes(theirs, first, mine)).screen();
  assert.match(said, new RegExp(`${org} knows a passkey that is not on your list: ${markOf(keyIdOf(planted.publicKey))}\\. Somebody who had one of your passkeys put it there`));
  assert.match(await says(theirs, "whoami"), /that is not on your list/);
});

personTest("whoever lost their only passkey reads on the page and in the terminal that there is no way back yet", async () => {
  const who = person("Wyn");
  await signsUp(world(), who);
  const terminal = naive(world(), newComputer(), "sign-in"), device = await newDevice(world(), "phone");
  await provesMailbox(world(), terminal, who.address);
  assert.match(terminal.screen(), /If you lost it, use your second one if you added one\. There is no other way back yet\./);
  await opensPage(terminal, device);
  assert.match(await reads(device.page, "Let your command line in?"), /Lost your passkey\? If you added a second one, use that\. There is no other way back into an account yet, not by mail and not by asking Naive\./);
  await terminal.closes();
});

personTest("help reads nothing and starts nothing, and a command with a word too many does nothing", async () => {
  const computer = newComputer();
  for (const command of ["sign-up", "sign-in", "whoami", "records", "passkey", "organization", "sign-out"]) {
    for (const asks of ["--help", "-h"]) {
      const screen = await says(computer, command, asks);
      assert.match(screen, new RegExp(`^naive ${command}`), command);
      assert.doesNotMatch(screen, /Your email address:/);
    }
  }
  assert.match(await saysNo(computer, "sign-up", "--please"), /naive sign-up takes nothing more/);
  assert.match(await saysNo(computer, "whoami"), /New to Naive\? Run naive sign-up/);
});

personTest("an organization without a name yet: the question says what to do, a working name can be changed, and later is an answer", async () => {
  const who = person("Yan"), { computer, terminal } = await signsUp(world(), { ...who, organization: "later" });
  assert.match(terminal.screen(), /Your own space is ready\. You have no organization yet: run naive sign-up again when you want one\./);
  assert.match(await says(computer, "whoami"), /You have no organization yet\. Run naive sign-up when you know what to call it: a working name will do\./);
  assert.deepEqual((await boxesOf(world(), computer)).organizations, [], "no record says there is one");
  assert.match(await saysNo(computer, "organization", "rename", "Next"), /you have no organization yet/);
  const again = naive(world(), computer, "sign-up");
  await again.sees("What is your organization called?"); again.types("");
  await again.sees(/Any name will do for now, your own too: naive organization rename changes it\. Or type later/);
  await again.sees("What is your organization called?"); again.types("Working Name");
  await skipsSecond(again);
  await again.sees("Working Name is ready.");
  assert.equal(await again.ends(), 0);
  assert.match(await says(computer, "organization", "rename", "Yan's Works"), /Working Name is called Yan's Works now\./);
  assert.match(await says(computer, "whoami"), /Yan's Works/);
  assert.match(await saysNo(computer, "organization", "rename", "a\u202Eb"), /a name is not empty/);
});

