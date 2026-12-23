// Every case of the hosted box again, this time behind the platform's real front: the same Worker that takes sign-ups, with a
// real session of a real account on every request, and every refusal told through it (EE-344, EE-363). The passkeys are this
// process's own here; a browser's are used in the other tests of this folder.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Effect, Exit, Scope } from "effect";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { hostedCases } from "../../naive/src/interfaces/hosted/tests/cases.ts";
import type { Lab, Stored } from "../../naive/src/interfaces/hosted/tests/lab.ts";
import { SITE } from "../../naive/src/interfaces/hosted/tests/passkey.ts";
import { type LocalPlatform, startPlatform } from "../local/platform.ts";
import { seal } from "../src/accounts/seal.ts";
import { makeAuth } from "../src/accounts/settings.ts";

let platform: LocalPlatform;
const scope = Effect.runSync(Scope.make());
before(async () => { platform = await runPromise(startPlatform({ perMinute: 100_000, entry: new URL("./lab-worker.ts", import.meta.url), site: SITE }).pipe(Effect.provideService(Scope.Scope, scope))); });
after(() => Effect.runPromise(Scope.close(scope, Exit.void)));

/** An account's session, made by Better Auth in the platform's own database, and sealed as the platform hands it out. */
const sessions = new Map<string, Promise<string>>();
const signsIn = async (account: string): Promise<string> => {
  const now = new Date().toISOString();
  await platform.database().prepare(`insert into "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt") values (?, '', ?, 1, ?, ?)`).bind(account, `${account}@account.invalid`, now, now).run();
  const context = await makeAuth(SITE, platform.secrets, platform.database() as Parameters<typeof makeAuth>[2]).$context;
  return Effect.runPromise(seal(platform.secrets.accounts, "session", (await context.internalAdapter.createSession(account)).token));
};
const sessionOf = (account: string): Promise<string> => {
  if (!account.startsWith("account-")) return Promise.resolve(account);
  const known = sessions.get(account) ?? signsIn(account);
  sessions.set(account, known);
  return known;
};

const ask: Lab["send"] = async (method, path, headers, body) => {
  const { "x-lab-account": account, ...rest } = headers;
  const answer = await platform.ask(path, { method, headers: { ...rest, ...(account ? { authorization: `Bearer ${await sessionOf(account)}` } : {}) }, ...(body === undefined ? {} : { body }) }), text = await answer.text();
  try { return { status: answer.status, body: JSON.parse(text) }; } catch { return { status: answer.status, body: text }; }
};
const lab: Lab = {
  send: ask,
  behind: (object, method, path, headers, body) => ask("POST", `/lab/${object}/behind`, {}, JSON.stringify({ behind: { method, path, headers, ...(body === undefined ? {} : { body }) } })),
  control: async (box, what) => { await ask("POST", `/lab/${box}/control`, {}, JSON.stringify(what)); },
  stored: async (box) => { const look = () => ask("GET", `/lab/${box}/stored`, {}); return (await look().catch(look)).body as unknown as Stored; },
  restart: () => runPromise(platform.restart),
};
for (const [what, act] of hostedCases(lab)) test(`behind the platform's front: ${what}`, act);

test("the front took every request above by a real session, and none without one", async () => {
  assert.ok(sessions.size > 40);
  assert.equal((await ask("GET", "/b/eu-0123456789abcdef0123/records/venture", { authorization: `Bearer ${(await sessionOf("account-other")).slice(0, -1)}` })).status, 401);
});
