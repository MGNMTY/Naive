// A later connection through MCP is the same person, with nothing typed again (D13, EE-363).
import assert from "node:assert/strict";
import { type Assistant, newAssistant } from "./assistant.ts";
import { signedAct } from "../../naive/src/interfaces/hosted/acts.ts";
import { ADA, boxesOf, calls, type Device, meOf, naive, newDevice, oneWorld, personTest, reads, sessionOf, signerOf, signsUp, trouble, world } from "./person.ts";

oneWorld();

/** The person touches their passkey and says yes or no. They type nothing. */
const answersAssistant = async (device: Device, page: string, says: "Let it in" | "No"): Promise<string> => {
  await device.page.goto(page);
  await reads(device.page, "An assistant wants to connect");
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  await reads(device.page, "Let this assistant in?");
  await device.page.locator("#allow-until").filter({ hasText: /./ }).waitFor();
  const shown = await device.page.locator("main").innerText();
  await device.page.getByRole("button", { name: says }).click();
  await device.page.waitForURL(/\/callback/);
  return shown;
};
const connected = async (name: string, device: Device): Promise<Assistant> => {
  const assistant = await newAssistant(world(), name);
  await answersAssistant(device, (await assistant.connects())!, "Let it in");
  await assistant.isLetIn();
  return assistant;
};

personTest("an assistant connects with a touch, on another device, and is the same account as the command line", async () => {
  const { computer, device: laptop } = await signsUp(world(), ADA), { person, space, organizations: [org] } = await boxesOf(world(), computer);
  const me = await meOf(world(), sessionOf(computer)!);
  // Ada's phone has the same passkey, as a synced passkey does, and has never been signed in.
  const phone = await newDevice(world(), "phone");
  await phone.give(await laptop.passkeys());

  const assistant = await newAssistant(world(), "Desk Assistant");
  const page = await assistant.connects();
  assert.ok(page, "the assistant is not let in by itself");
  const shown = await answersAssistant(phone, page, "Let it in");
  assert.match(shown, /Desk Assistant/);
  assert.match(shown, new RegExp(new URL(assistant.callback).host));
  assert.match(shown, /read what is in your own space and in your organizations/);
  assert.doesNotMatch(shown, /Ada Example/, "the page does not know her name: it is in her space");
  await assistant.isLetIn();

  assert.deepEqual(await assistant.tools(), ["my_organizations", "read_record", "who_am_i"], "there is nothing to write with");
  assert.deepEqual(await assistant.uses("who_am_i"), { account: me.account, person, space, name: ADA.name, country: ADA.country, time_zone: ADA.zone });
  assert.deepEqual(await assistant.uses("my_organizations"), [{ box: org, name: ADA.organization, phase: "discovery" }]);
  assert.equal(((await assistant.uses("read_record", { type: "venture", id: org, box: org })) as { record: { value: { name: string } } }).record.value.name, ADA.organization);
  assert.match(String(await assistant.uses("read_record", { type: "goal" })), /no-such-type/);

  // Another founder's box, by its id, which is no secret.
  const { computer: other } = await signsUp(world(), { ...ADA, address: "pia@example.com", name: "Pia Example" }), pias = await boxesOf(world(), other);
  assert.match(String(await assistant.uses("read_record", { type: "founder-private", box: pias.space })), /not-in-this-business: nobody in .* let this assistant in/);

  // The token alone, or a request made up around it, writes nothing and reads nothing past the MCP endpoint.
  const token = assistant.tokens()!.access_token, thief = await signerOf(world(), other);
  assert.equal((await calls(world(), `/b/${space}/records/founder-private/${person}`, { session: token })).status, 401);
  assert.equal((await calls(world(), `/b/${org}/acts`, { session: token, body: signedAct(org!, thief, [{ node: `venture/${org}`, seen: 1, set: { name: "Taken" } }], new Date().toISOString()) })).status, 401);

  // Signing out everywhere closes the assistant at once, though its token would still be good for minutes.
  const out = naive(world(), computer, "sign-out", "--everywhere");
  await out.ends();
  const after = await calls(world(), "/mcp", { session: token, body: { jsonrpc: "2.0", id: 1, method: "tools/list" }, headers: { accept: "application/json, text/event-stream" } });
  assert.equal(after.status, 401);
  assert.ok(await assistant.connects(), "its refresh token brings nothing back either: it is sent to the browser");
  await assistant.quits();
});

personTest("a person says no, and the assistant gets nothing", async () => {
  const { device } = await signsUp(world(), { ...ADA, address: "nora@example.com", name: "Nora Example" });
  const assistant = await newAssistant(world(), "Unwanted Assistant");
  await answersAssistant(device, (await assistant.connects())!, "No");
  assert.equal(await assistant.isTurnedAway(), "access_denied");
  assert.equal(assistant.tokens(), undefined);
  await assistant.quits();
});

personTest("a person with no account and no passkey cannot let an assistant in, and is told what to do", async () => {
  const device = await newDevice(world());
  const assistant = await newAssistant(world(), "Early Assistant");
  await device.page.goto((await assistant.connects())!);
  assert.match(await reads(device.page, "An assistant wants to connect"), /Run naive sign-up in your command line first/);
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  assert.match(await trouble(device.page), /No passkey was used/);
  await assistant.quits();
});

personTest("the consent page alone, without a touch, lets nothing in", async () => {
  const device = await newDevice(world());
  const assistant = await newAssistant(world(), "Sly Assistant");
  await device.page.goto((await assistant.connects())!);
  await device.page.goto(device.page.url().replace("/passkey?", "/allow?"));
  await reads(device.page, "This page has ended");
  assert.match(await trouble(device.page), /Touch your passkey first/);
  await assistant.quits();
});

personTest("a command line's session is not an assistant's token, and an assistant's token is not a session", async () => {
  const { computer, device } = await signsUp(world(), { ...ADA, address: "olga@example.com" });
  const assistant = await connected("Honest Assistant", device);
  const list = { body: { jsonrpc: "2.0", id: 1, method: "tools/list" }, headers: { accept: "application/json, text/event-stream" } };
  assert.equal((await calls(world(), "/mcp", { ...list, session: sessionOf(computer)! })).status, 401);
  assert.equal((await calls(world(), "/mcp", list)).status, 401);
  assert.equal((await calls(world(), "/v1/me", { session: assistant.tokens()!.access_token })).status, 401);
  await assistant.quits();
});

personTest("the touch that lets an assistant in is for that assistant, and one let in twice reads by the last", async () => {
  const { device } = await signsUp(world(), { ...ADA, address: "quin@example.com", name: "Quin Example" });
  const honest = await connected("Honest Assistant", device), kept = () => world().platform.database().prepare(`select count(*) as n from "letIn"`).bind().first<{ n: number }>();
  const before = (await kept())!.n;
  // Another assistant's request, answered with what was shown for the first: the page's own words are sealed to one assistant.
  const sly = await newAssistant(world(), "Sly Assistant");
  await device.page.goto((await sly.connects())!); // the browser is still signed in from the touch before, so the question comes at once
  await reads(device.page, "Let this assistant in?");
  const query = new URL(device.page.url()).search.slice(1);
  const answers = (body: object) => device.page.evaluate((b) => fetch("/allow/answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json().then((j) => ({ status: r.status, why: (j as { why?: string }).why }))), body);
  assert.deepEqual(await answers({ query, allow: true }), { status: 422, why: "touch-again" }, "a yes without a touch");
  assert.deepEqual(await answers({ query, allow: true, grant: "e30.AAAA", response: {} }), { status: 422, why: "touch-again" }, "a yes to words the platform did not write");
  assert.equal((await kept())!.n, before);
  assert.equal(sly.tokens(), undefined);
  assert.equal((await honest.uses("who_am_i") as { name: string }).name, "Quin Example");
  await honest.quits(); await sly.quits();
});
