// A later connection through MCP is the same person, with nothing typed again (D13, EE-363).
import assert from "node:assert/strict";
import { type Assistant, newAssistant } from "./assistant.ts";
import { ADA, calls, type Device, naive, newDevice, oneWorld, personTest, reads, sessionOf, signsUp, trouble, world } from "./person.ts";

oneWorld();

/** The person touches their passkey and says yes or no. They type nothing. */
const answersAssistant = async (device: Device, page: string, says: "Let it in" | "No"): Promise<string> => {
  await device.page.goto(page);
  await reads(device.page, "An assistant wants to connect");
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  await reads(device.page, "Let this assistant in?");
  await device.page.locator("#allow-person").filter({ hasText: /./ }).waitFor();
  const shown = await device.page.locator("main").innerText();
  await device.page.getByRole("button", { name: says }).click();
  return shown;
};
const connected = async (name: string, device: Device): Promise<Assistant> => {
  const assistant = await newAssistant(world(), name);
  await answersAssistant(device, (await assistant.connects())!, "Let it in");
  await assistant.isLetIn();
  return assistant;
};

personTest("an assistant connects with a touch, on another device, and is the same account as the command line", async () => {
  const { computer, device: laptop } = await signsUp(world(), ADA);
  const me = (await calls(world(), "/v1/me", { session: sessionOf(computer)! })).body;
  // Ada's phone has the same passkey, as a synced passkey does, and has never been signed in.
  const phone = await newDevice(world(), "phone");
  await phone.give(await laptop.passkeys());

  const assistant = await newAssistant(world(), "Desk Assistant");
  const page = await assistant.connects();
  assert.ok(page, "the assistant is not let in by itself");
  const shown = await answersAssistant(phone, page, "Let it in");
  assert.match(shown, /Desk Assistant/);
  assert.match(shown, new RegExp(new URL(assistant.callback).host));
  assert.match(shown, /Ada Example, Kettle Works/, "the page says whose account it is");
  await assistant.isLetIn();

  const said = await assistant.whoAmI();
  assert.equal(said["account"], me["account"]);
  assert.deepEqual(said, { account: me["account"], name: ADA.name, country: ADA.country, time_zone: ADA.zone, organization: ADA.organization });

  // Signing out everywhere closes the assistant at once, though its token would still be good for minutes.
  const out = naive(world(), computer, "sign-out", "--everywhere");
  await out.ends();
  const token = assistant.tokens()!.access_token;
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
