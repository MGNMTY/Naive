// What is kept of a talk is what its guest agreed to before it began (./consent.sql), proved on a real Postgres with plain SQL
// sent as each role, so our own code is not what holds it.
//   node "packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent-test.ts"
// The business is Magnanimity. Every person, talk and word in it is a test one.
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import pg from "pg";
import { NodeFs } from "../../../../core/effect/fs.ts";
import { found, makeTables } from "../../../../store/postgres/tables.ts";
import { startPostgres } from "../../../../store/postgres/test-server.ts";
import { makeInterviewTables } from "./consent.ts";

type Row = Record<string, unknown>;
const server = await startPostgres(), db = await server.database(), open: pg.Client[] = [];
const client = async (role: string): Promise<pg.Client> => { const c = new pg.Client({ connectionString: server.url(role, db) }); c.on("error", () => {}); await c.connect(); open.push(c); return c; };
await server.sql(db, makeTables.pipe(Effect.andThen(makeInterviewTables), Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] }, investor: { need: ["read"] } },
  people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "founder", aiKey: "their-ai" }, { id: "test-investor", name: "Test investor", role: "investor", key: "investor" }],
})), Effect.andThen(found({ business: { id: "test-other", name: "TEST other" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] } }, people: [{ id: "test-outsider", name: "Test outsider", role: "founder", key: "outsider" }] })), Effect.provide(NodeFs)));
const owner = await client("owner"), app = await client("naive_app"), page = await client("naive_page");
after(async () => { for (const c of open) await c.end().catch(() => {}); server.stop(); });

/** The last statement's rows, or the rule that refused it. Everything runs in one transaction, signed in with a key. */
const as = async (key: string, statements: readonly (readonly [string, ...unknown[]])[], on = app): Promise<readonly Row[] | string> => {
  try {
    await on.query("begin"); await on.query("select sign_in($1)", [key]);
    let rows: readonly Row[] = [];
    for (const [q, ...with_] of statements) ({ rows } = await on.query<Row>(q, with_));
    await on.query("commit"); return rows;
  } catch (e) { await on.query("rollback"); const x = e as pg.DatabaseError; return x.code === "NAIVE" ? x.detail! : `${x.code} ${x.message}`; }
};
const guest = async (secret: string, recorded: boolean, stored: boolean, on = page): Promise<Row | string> => {
  try { return (await on.query<{ a: Row }>("select consent_answer($1, $2, $3) as a", [secret, recorded, stored])).rows[0]!.a; } catch (e) { const x = e as pg.DatabaseError; return x.code === "NAIVE" ? x.detail! : `${x.code} ${x.message}`; }
};
const change = (type: string, id: string, from: number, v: object) => ["select change($1, $2, $3, $4::text::json, '[]', null)", type, id, from, JSON.stringify(v)] as const;
const good = (x: unknown): void => { assert.ok(typeof x !== "string", String(x)); };
const kept = async (talk: string): Promise<Row> => (await owner.query<Row>("select (select count(*)::int from said where interview = $1 and about = 'transcript') as transcripts, (select count(*)::int from said where interview = $1 and about <> 'transcript') as quotes, (select count(*)::int from recording where interview = $1) as recordings, (select count(*)::int from interview_need where interview = $1) as needs", [talk])).rows[0]!;
const now = async (): Promise<string> => (await owner.query<{ n: string }>("select clock_timestamp()::text as n")).rows[0]!.n;

let made = 0;
/** A test guest with an invitation, its link, and a talk that begins this many seconds from now. */
const invited = async (seconds = 3600): Promise<{ readonly contact: string; readonly out: string; readonly talk: string; readonly secret: string; readonly booked: Row }> => {
  const k = ++made, contact = `p-${k}`, out = `o-${k}`, talk = `i-${k}`;
  const booked = { contact, came_from: out, status: "booked", held_by: "video", starts_at: new Date(Date.parse(await now()) + seconds * 1000).toISOString() };
  good(await as("their-ai", [change("contact", contact, 0, { customer_type: "test", found_through: "introduced" }), change("outreach", out, 0, { contact, channel: "email", direction: "out", purpose: "invite", status: "waiting-for-yes" }), change("interview", talk, 0, booked)]));
  const link = await as("their-ai", [["select consent_link($1) as s", out]]); good(link);
  return { contact, out, talk, secret: (link as Row[])[0]!["s"] as string, booked };
};
const transcript = (talk: string) => ["insert into said (business, interview, about, words) values ('magnanimity', $1, 'transcript', 'TEST words')", talk] as const;
const recording = (talk: string) => ["insert into recording (business, interview, place) values ('magnanimity', $1, 'TEST place')", talk] as const;
const need = (talk: string) => change("interview_need", `${talk}/test-need`, 0, { interview: talk, need: "test-need", unprompted: true, ranked_first: false, pays_for_workaround: false });
const quote = (talk: string) => ["insert into said (business, interview, about, words) values ('magnanimity', $1, 'test-need', 'TEST quote')", talk] as const;

describe("what a guest agreed to before a talk", { concurrency: 1 }, () => {
  before(async () => { good(await as("founder", [change("need", "test-need", 0, { wording: "TEST need", kind: "need", target: false })])); });

  test("no link is made before a person of the business agreed the words, and an AI cannot agree them", async () => {
    const setUp = [change("contact", "p-0", 0, { customer_type: "test", found_through: "introduced" }), change("outreach", "o-0", 0, { contact: "p-0", channel: "email", direction: "out", purpose: "invite", status: "waiting-for-yes" })];
    good(await as("founder", setUp));
    assert.equal(await as("founder", [["select consent_link('o-0')"]]), "words-not-agreed");
    const agree = ["select agree_wording(id) from consent_wording"] as const;
    assert.equal(await as("their-ai", [agree]), "person-only");
    assert.equal(await as("investor", [agree]), "no-right");
    good(await as("founder", [agree])); good(await as("founder", [["select consent_link('o-0')"]]));
  });

  test("each way of leaving the two boxes keeps exactly what it allows", async () => {
    const ways = [
      { ticks: null, lets: [false, false, false, false] }, { ticks: [false, false], lets: [false, false, false, false] },
      { ticks: [true, false], lets: [false, false, false, false] }, { ticks: [false, true], lets: [false, false, true, true] }, { ticks: [true, true], lets: [true, true, true, true] },
    ] as const;
    for (const { ticks, lets } of ways) {
      const g = await invited();
      if (ticks) good(await guest(g.secret, ticks[0], ticks[1]));
      const got: boolean[] = [];
      for (const s of [recording(g.talk), transcript(g.talk), need(g.talk), quote(g.talk)]) { const r = await as("their-ai", [s]); if (typeof r === "string") assert.equal(r, "no-consent"); got.push(typeof r !== "string"); }
      assert.deepEqual(got, lets, `boxes ${JSON.stringify(ticks)}: recording, transcript, need, quote`);
      const first = await as("their-ai", [change("interview", g.talk, 1, { ...g.booked, problem_first: "TEST problem" })]);
      assert.equal(typeof first !== "string", lets[2], "the problem they named first is something they said");
      assert.deepEqual(await kept(g.talk), { recordings: Number(lets[0]), transcripts: Number(lets[1]), needs: Number(lets[2]), quotes: Number(lets[3]) });
      if (!lets[2]) assert.equal((await owner.query("select 1 from version where type in ('interview_need', 'interview') and value::text like '%' || $1 || '%' and (type = 'interview_need' or value::text like '%TEST problem%')", [g.contact])).rowCount, 0, "nor is it left in the history");
    }
  });

  test("nobody but the guest can answer: not the founder, not their AI, not by hand", async () => {
    const g = await invited();
    for (const key of ["founder", "their-ai"]) {
      assert.match(await as(key, [["select consent_answer($1, true, true)", g.secret]]) as string, /^42501/);
      assert.match(await as(key, [["insert into consent (business, outreach, n, recorded, stored, wording, link) values ('magnanimity', $1, 1, true, true, 'x', 'x')", g.out]]) as string, /^42501/);
      assert.match(await as(key, [["select * from consent_link"]]) as string, /^42501/);
      assert.equal(await as(key, [change("interview", g.talk, 1, { ...g.booked, consent_at: await now() })]), "no-column");
      await as(key, [change("consent", g.out, 0, { recorded: true, stored: true })]); // a record that calls itself consent is only a record
    }
    assert.equal(await guest("0".repeat(64), true, true), "nothing");
    assert.equal(await guest("", true, true), "nothing");
    assert.equal(await as("their-ai", [transcript(g.talk)]), "no-consent");
    assert.deepEqual(await as("outsider", [["select * from consent"]]), [], "another business sees no answer");
    assert.deepEqual(await as("investor", [["select * from consent"]]), [], "nor does somebody who may not read interviews");
  });

  test("a yes counts only from before the talk; a no counts at any time and leaves what was kept", async () => {
    const late = await invited(-60);
    assert.equal(await guest(late.secret, true, true), "too-late");
    assert.equal(await guest(late.secret, false, true), "too-late");
    good(await guest(late.secret, false, false));
    assert.equal(await as("their-ai", [transcript(late.talk)]), "no-consent");
    // Agreed in time. Then the record is made to say that the talk began before that.
    const moved = await invited(); good(await guest(moved.secret, true, true));
    good(await as("their-ai", [change("interview", moved.talk, 1, { ...moved.booked, starts_at: "2026-01-01T00:00:00Z" })]));
    assert.equal(await as("their-ai", [transcript(moved.talk)]), "no-consent");
    // Agreed in time, the talk began, a part was kept, and then they take it back.
    const g = await invited(1); good(await guest(g.secret, true, true));
    await owner.query("select pg_sleep(1.1)");
    good(await as("their-ai", [recording(g.talk)]));
    good(await guest(g.secret, false, true));
    assert.equal(await as("their-ai", [transcript(g.talk)]), "no-consent", "a transcript needs both");
    good(await as("their-ai", [need(g.talk), quote(g.talk)]));
    assert.equal(await guest(g.secret, true, true), "too-late");
    good(await guest(g.secret, false, false));
    assert.deepEqual(await kept(g.talk), { recordings: 1, transcripts: 0, needs: 1, quotes: 1 });
  });

  test("an answer is for its own talk and its own guest", async () => {
    const yes = await invited(), silent = await invited(); good(await guest(yes.secret, true, true));
    assert.equal(await as("their-ai", [change("interview", silent.talk, 1, { ...silent.booked, came_from: yes.out })]), "no-record", "another guest's invitation");
    assert.equal(await as("their-ai", [change("interview", "i-second", 0, { ...yes.booked })]), "already-there", "a second talk on one invitation");
    const without = { contact: silent.contact, status: "booked", held_by: "phone", starts_at: silent.booked["starts_at"] };
    good(await as("their-ai", [change("interview", "i-uninvited", 0, without)]));
    assert.equal(await as("their-ai", [transcript("i-uninvited")]), "no-consent", "a talk that no invitation led to");
  });

  test("two at once: a no and a transcript never cross, whichever is first", async () => {
    const other = await client("naive_page");
    const g = await invited(); good(await guest(g.secret, true, true));
    await other.query("begin"); good(await guest(g.secret, false, false, other)); // said, and not finished yet
    const waits = as("their-ai", [transcript(g.talk)]);
    assert.equal(await Promise.race([waits, new Promise((r) => { setTimeout(r, 200, "still waiting"); })]), "still waiting");
    await other.query("commit"); assert.equal(await waits, "no-consent");

    const h = await invited(); good(await guest(h.secret, true, true));
    await app.query("begin"); await app.query("select sign_in('their-ai')"); await app.query(...([transcript(h.talk)[0], [h.talk]] as const));
    const no = guest(h.secret, false, false, other);
    assert.equal(await Promise.race([no, new Promise((r) => { setTimeout(r, 200, "still waiting"); })]), "still waiting");
    await app.query("commit"); good(await no);
    assert.equal((await kept(h.talk))["transcripts"], 1, "it was kept while they agreed");

    const d = await invited(), both = await Promise.all([guest(d.secret, true, true), guest(d.secret, true, true, other)]); both.forEach(good);
    assert.equal((await owner.query("select 1 from consent where outreach = $1", [d.out])).rowCount, 1, "pressed twice, answered once");
  });

  test("the connection dies halfway: no half answer is left, and the same answer goes through again", async () => {
    const g = await invited(), dies = await client("naive_page");
    await dies.query("begin"); good(await guest(g.secret, true, true, dies));
    await owner.query("select pg_terminate_backend($1)", [(dies as unknown as { processID: number }).processID]);
    assert.equal(await as("their-ai", [transcript(g.talk)]), "no-consent");
    good(await guest(g.secret, true, true)); good(await as("their-ai", [transcript(g.talk)]));
  });

  test("a guest whose details are deleted: the transcript, and what they agreed to, stay", async () => {
    const g = await invited(); good(await guest(g.secret, true, true));
    good(await as("founder", [["insert into contact_detail (business, contact, kind, value) values ('magnanimity', $1, 'email', 'test-guest@example.com')", g.contact], transcript(g.talk), ["select forget($1)", g.contact]]));
    assert.deepEqual((await owner.query("select (select count(*)::int from contact_detail where contact = $1) as details, (select count(*)::int from consent where outreach = $2) as answers", [g.contact, g.out])).rows[0], { details: 0, answers: 1 });
    assert.equal((await kept(g.talk))["transcripts"], 1);
    good(await guest(g.secret, false, false)); assert.equal((await kept(g.talk))["transcripts"], 1, "and a no afterwards does not take it out");
  });

  test("every answer leads back to the exact words that were read, and what 1.1.2 asks of its data still runs", async () => {
    const [w] = (await owner.query<{ id: string }>("select id from consent_wording")).rows;
    await assert.rejects(owner.query("update consent_wording set says = says || '{\"title\": \"Something else\"}'"), /check constraint/);
    assert.deepEqual((await owner.query("select distinct wording from consent")).rows, [{ wording: w!.id }]);
    const asked = readFileSync(new URL("./questions.sql", import.meta.url), "utf8").split("\n").filter((l) => !l.startsWith("\\echo")).join("\n").replace(/--.*/g, "").split(";").map((q) => q.trim()).filter(Boolean);
    assert.equal(asked.length, 7);
    for (const q of asked) good(await as("founder", [[q]]));
    const [last] = [await as("founder", [[asked[6]!]])] as [Row[]];
    assert.ok(last.some((r) => r["may_record"] === true) && last.some((r) => r["answered"] === false));
  });
});
