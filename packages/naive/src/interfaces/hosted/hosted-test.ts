// The smallest hosted box, sent what a founder's browser would send, in this process. run-workerd.ts sends the same to the
// same code inside Cloudflare's own runtime.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { newBoxId } from "./acts.ts";
import { frontOver } from "./front.ts";
import { hostedCases } from "./tests/cases.ts";
import { labAccounts } from "./tests/lab-box.ts";
import { nodeLab } from "./tests/node-lab.ts";

const lab = nodeLab();
after(() => lab.close());
for (const [what, run] of hostedCases(lab)) test(`a hosted box: ${what}`, run);

test("an answer cut off while the object ends is answered as not now, never as half an answer", async () => {
  const cut = () => new Response(new ReadableStream({ pull: (to) => { to.enqueue(new TextEncoder().encode('{"rec')); to.error(new Error("the object ended")); } }), { status: 200 });
  const boxes = { idFromName: (name: string) => name, get: () => ({ fetch: async () => cut() }) }, none = { put: async () => null, get: async () => null, list: async () => ({ objects: [], truncated: false }) };
  const env = { BOXES: { jurisdiction: () => boxes }, LINES_EU: none, LINES_US: none, KEYS: { get: async () => null, put: async () => {} }, KEYS_MASTER: "", PLATFORM_ORIGIN: "", PASSKEY_DOMAIN: "" };
  const told = await frontOver(labAccounts).fetch(new Request(`http://localhost/b/${newBoxId("eu")}/records/venture`, { headers: { "x-lab-account": "account-1" } }), env);
  assert.deepEqual([told.status, JSON.parse(await told.text()).refused], [503, "not-now"]);
});
