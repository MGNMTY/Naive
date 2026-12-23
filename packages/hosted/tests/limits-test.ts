// How much one place may ask of the platform, and what a flood costs everybody else (limits.ts, place.ts, sweep.ts). The
// numbers and the day are tried over a database in this process, where the clock can be moved. The doors are tried on the
// real Worker, where the runtime's own limiter counts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { after, test } from "node:test";
import { Effect, Redacted } from "effect";
import { TestClock } from "effect/testing";
import { ACCOUNTS_KEPT_FOR, CODES_A_DAY, CODES_AN_HOUR, Limits, LimitsInDatabase, NEAR_A_DAY, NEAR_AN_HOUR, NEW_AT_FIRST, NEW_EACH_HOUR, MAILS_A_DAY, WIDE_A_DAY } from "../src/accounts/limits.ts";
import { placeOf } from "../src/accounts/place.ts";
import type { Database } from "../src/accounts/rows.ts";
import { calls, mailCount, oneWorld, personTest, signsUp, startWorld, world, ADA } from "./person.ts";

oneWorld();

const HOUR = 3_600_000, MIDNIGHT = Date.UTC(2026, 11, 24);
const fresh = (): Database => {
  const db = new DatabaseSync(":memory:");
  db.exec(/create table "codeCount"[^;]*;/.exec(readFileSync(new URL("../migrations/0002_platform.sql", import.meta.url), "utf8"))![0]);
  const prepare = (sql: string, values: readonly (string | number)[] = []): ReturnType<Database["prepare"]> => ({
    bind: (...more) => prepare(sql, more),
    first: <T>() => Promise.resolve((db.prepare(sql).get(...values) ?? null) as T | null),
    all: () => Promise.resolve({ results: db.prepare(sql).all(...values) }),
    run: () => Promise.resolve(db.prepare(sql).run(...values)),
  });
  return { prepare, batch: async (all) => { for (const one of all) await one.run(); } };
};
type Asks = { readonly who?: string; readonly has?: boolean; readonly near?: string; readonly wide?: string };
type Said = "mailed" | "held" | "refused";
/** One day of the platform's mail: a clock that is moved by hand, and what each asking got. */
const day = (acts: (asks: (one: Asks) => Effect.Effect<{ said: Said; opens: number | undefined }>, at: (hour: number) => Effect.Effect<void>) => Effect.Effect<void>) => {
  let n = 0;
  return Effect.runPromise(Effect.gen(function* () {
    const limits = yield* Limits;
    const asks = ({ who = `someone-${++n}`, has = false, near = `near-${++n}`, wide = `wide-${++n}` }: Asks) => limits.code(who, has, { near, wide }).pipe(
      Effect.map(({ mail, opens }) => ({ said: mail ? "mailed" as const : "held" as const, opens })),
      Effect.catchTag("LimitReached", () => Effect.succeed({ said: "refused" as const, opens: undefined })), Effect.orDie);
    yield* TestClock.setTime(MIDNIGHT);
    yield* acts(asks, (hour) => TestClock.setTime(MIDNIGHT + hour * HOUR));
  }).pipe(Effect.provide(LimitsInDatabase(fresh())), Effect.provide(TestClock.layer()), Effect.scoped));
};
const times = <A>(n: number, one: (i: number) => Effect.Effect<A>) => Effect.forEach(Array.from({ length: n }, (_, i) => i), one);
const mailed = (all: readonly { said: Said }[]): number => all.filter((a) => a.said === "mailed").length;

test("the numbers leave room below what Cloudflare sends for this account in a day", () => {
  // Read from the account on 2026-12-23: 1,000 mails a day.
  assert.ok(MAILS_A_DAY <= 900);
  assert.equal(NEW_AT_FIRST + 23 * NEW_EACH_HOUR + ACCOUNTS_KEPT_FOR, MAILS_A_DAY, "what new addresses can have by the last hour, and what is kept for people with an account, are the whole");
});

test("one address gets five an hour and twenty a day, wherever it is asked for", () => day((asks, at) => Effect.gen(function* () {
  assert.equal(mailed(yield* times(9, () => asks({ who: "ada" }))), CODES_AN_HOUR);
  let sent = CODES_AN_HOUR;
  for (let h = 1; h < 24; h++) { yield* at(h); sent += mailed(yield* times(9, () => asks({ who: "ada" }))); }
  assert.equal(sent, CODES_A_DAY);
})));

test("one place, and the wide network around it, use up their own share and no more, whatever addresses they type", () => day((asks, at) => Effect.gen(function* () {
  let near = mailed(yield* times(100, () => asks({ near: "flat-4", wide: "street" })));
  assert.equal(near, NEAR_AN_HOUR);
  for (let h = 1; h < 24; h++) { yield* at(h); near += mailed(yield* times(100, () => asks({ near: "flat-4", wide: "street" }))); }
  assert.equal(near, NEAR_A_DAY);
  const wide = near + mailed(yield* times(500, () => asks({ wide: "street" })));
  assert.equal(wide, WIDE_A_DAY);
  assert.equal((yield* asks({})).said, "mailed", "a founder somewhere else is not touched by it");
})));

test("a flood from hundreds of networks costs part of an hour's share of new addresses, and the next hour opens", () => day((asks, at) => Effect.gen(function* () {
  assert.equal(mailed(yield* times(400, () => asks({}))), NEW_AT_FIRST);
  const late = yield* asks({});
  assert.equal(late.said, "held");
  assert.equal(late.opens, MIDNIGHT + HOUR, "it says when to come back");
  yield* at(1);
  assert.equal((yield* asks({})).said, "mailed");
})));

test("a network that asked already today gives way to one that did not", () => day((asks) => Effect.gen(function* () {
  // Eight networks, each within its own limits, ask again and again.
  const crowd = yield* times(64, (i) => asks({ near: `n${i % 8}`, wide: `w${i % 8}` }));
  assert.equal(mailed(crowd), 8 + NEW_AT_FIRST / 2, "the first of each, and then half of what is open");
  assert.equal((yield* asks({})).said, "mailed", "whoever comes from a network that did not ask yet goes ahead");
  assert.equal((yield* asks({ near: "n1" })).said, "held");
})));

test("someone with an account gets a code while the share of new addresses is spent, and hears the same words as a stranger", () => day((asks) => Effect.gen(function* () {
  yield* times(400, () => asks({}));
  const member = yield* asks({ has: true }), stranger = yield* asks({});
  assert.deepEqual([member.said, stranger.said], ["mailed", "held"]);
  assert.equal(member.opens, stranger.opens, "what is said does not tell them apart");
  assert.notEqual(member.opens, undefined);
})));

test("what was refused is not counted, so a flood cannot use up what it did not get", () => day((asks, at) => Effect.gen(function* () {
  yield* times(3000, () => asks({}));
  let kept = 0;
  for (let h = 1; h < 24; h++) { yield* at(h); kept += mailed(yield* times(100, () => asks({}))); }
  assert.equal(kept, 23 * NEW_EACH_HOUR, "each later hour opened as if nobody had flooded before it");
  assert.equal(mailed(yield* times(500, (i) => asks({ has: true, who: `member-${i}` }))), ACCOUNTS_KEPT_FOR, "and what is kept for people with an account was all there");
  assert.equal((yield* asks({ has: true })).said, "refused", "then the day is over for everyone, and it says so");
})));

test("a place is a network and not a machine: one IPv4 address, one IPv6 /64, and the wide network around it", async () => {
  const key = Redacted.make("k".repeat(32)), at = (ip: string, when = MIDNIGHT) => Effect.runPromise(placeOf(key, ip, when));
  const [a, b, c, d] = await Promise.all(["2001:db8:1:2::1", "2001:db8:1:2:ffff:1:2:3", "2001:0db8:0001:0003::1", "2001:db8:2::1"].map((ip) => at(ip)));
  assert.equal(a!.near, b!.near); assert.notEqual(a!.near, c!.near); assert.equal(a!.wide, c!.wide); assert.notEqual(a!.wide, d!.wide);
  const [e, f, g] = await Promise.all(["203.0.113.7", "::ffff:203.0.113.7", "203.0.113.8"].map((ip) => at(ip)));
  assert.deepEqual(e, f); assert.notEqual(e!.near, g!.near); assert.equal(e!.wide, g!.wide);
  assert.notEqual((await at("203.0.113.7", MIDNIGHT + 24 * HOUR)).near, e!.near, "tomorrow it has another name, so no list of a place's days can be made");
  assert.doesNotMatch(JSON.stringify([a, e]), /203|2001|db8/);
});

const HERE = { "lab-from": "2001:db8:aaaa:1::1" };
const small = (() => { let one: ReturnType<typeof startWorld> | undefined; after(async () => { await (await one)?.end(); }); return () => (one ??= startWorld(10)); })();

personTest("no spelling of a door's address gets round the limit, and neither do the other addresses of one home", async () => {
  const it = await small();
  const spelled = ["/v1/sign-up/code", "/v1/sign-up/code/", "/v1/sign-up/%63ode", "/v1/sign-up/cod%65/", "/v1/sign-up/code?x=1", "/v1//sign-up/code"];
  const said: number[] = [];
  for (let i = 0; i < 30; i++) said.push((await calls(it, spelled[i % spelled.length]!, { body: { address: `spell${i}@example.com` }, headers: { "lab-from": `2001:db8:aaaa:1::${i + 1}` } })).status);
  assert.equal(said.filter((s) => s === 200).length, 10, said.join());
  assert.ok(said.includes(429));
});

personTest("each kind of door has a limit of its own, so asking for codes does not close the page", async () => {
  const it = await small(), origin = it.platform.origin;
  const asks = async (path: string, body: unknown, headers: Record<string, string> = HERE) => { const said: number[] = []; for (let i = 0; i < 12; i++) said.push((await calls(it, path, { body, headers: { origin, ...headers } })).status); return said; };
  const from = { "lab-from": "2001:db8:aaaa:2::1" };
  await asks("/v1/sign-up/code", { address: "door@example.com" }, from);
  assert.deepEqual(await asks("/passkey/touch/options", {}, from), [...Array<number>(10).fill(200), 429, 429], "a question for a passkey writes a row, so it is counted");
  assert.deepEqual((await asks("/api/auth/oauth2/register", { client_name: "Many", redirect_uris: ["http://127.0.0.1:7/cb"], token_endpoint_auth_method: "none" }, from)).slice(-2), [429, 429]);
});

const count = (table: string) => world().platform.database().prepare(`select count(*) as n from "${table}"`).bind().first<{ n: number }>().then((r) => r!.n);
const run = (sql: string) => world().platform.database().prepare(sql).bind().run();

personTest("when the share of new addresses is spent, a person with an account still gets a code, and a stranger cannot tell", async () => {
  await signsUp(world(), ADA);
  await run(`insert into "codeCount" ("who", "until", "count") values ('new', ${(Math.floor(Date.now() / (24 * HOUR)) + 1) * 24 * HOUR}, 5000) on conflict do update set "count" = 5000`);
  const already = await mailCount(world(), ADA.address);
  const [member, stranger] = [await calls(world(), "/v1/sign-up/code", { body: { address: ADA.address } }), await calls(world(), "/v1/sign-up/code", { body: { address: "nobody-yet@example.com" } })];
  assert.deepEqual(member, stranger);
  assert.equal(member.status, 200);
  assert.ok(Date.parse(String(member.body["opens"])) > Date.now());
  for (let i = 0; i < 50 && (await mailCount(world(), ADA.address)) === already; i++) await new Promise((r) => setTimeout(r, 40));
  assert.equal(await mailCount(world(), ADA.address), already + 1);
  assert.equal(await mailCount(world(), "nobody-yet@example.com"), 0);
  await run(`delete from "codeCount"`);
});

personTest("what has ended is removed: codes, passkey questions, requests, sessions and counts", async () => {
  for (let i = 0; i < 20; i++) await calls(world(), "/passkey/touch/options", { body: {}, headers: { origin: world().platform.origin } });
  await calls(world(), "/v1/sign-up/code", { body: { address: "left@example.com" } });
  assert.ok(await count("verification") > 20);
  const old = "2000-01-01T00:00:00.000Z";
  for (const table of ["verification", "deviceCode", "session"]) await run(`update "${table}" set "expiresAt" = '${old}'`);
  await run(`delete from "codeCount" where "who" = 'sweep'`);
  await calls(world(), "/v1/sign-up/code", { body: { address: "next@example.com" } });
  for (let i = 0; i < 50 && (await count("verification")) > 1; i++) await new Promise((r) => setTimeout(r, 40));
  assert.deepEqual([await count("verification"), await count("deviceCode"), await count("session")], [1, 0, 0], "only the code just asked for is left");
});
