// Tests check-record-references.ts by where a business is kept: the same business in a folder and in a real Postgres
// gives the same words, a database's own rules hold (what a person may not read, what was taken back, what still waits,
// another business in the same tables), and a folder never counts the records of a business nested in it.
// TEST ONLY: the business, its people, its keys and every value here are made up for the test.
//   node packages/naive/src/checks/check-record-references-places-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../core/effect/fs.ts";
import { REFERENCES_CHECK } from "../records/record-references.ts";
import { startPostgres } from "../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../store/postgres/records.ts";
import { found, makeTables } from "../store/postgres/tables.ts";

const CHECK = join(new URL("../../../..", import.meta.url).pathname, REFERENCES_CHECK);
const NAME = "test-shop";
/** One record: its type, its id in the tables, its path in a folder and its value. */
type Rec = { readonly type: string; readonly id: string; readonly path: string; readonly value: Value };
const rec = (type: string, id: string, folder: string, value: Value, file = `${id}.json`): Rec => ({ type, id, path: `${folder}/${file}`, value });

const money = { value: 1, currency: "EUR" };
const customer = (id: string) => rec("customer", id, "customers", { id });
const supplier = (id: string) => rec("supplier", id, "supply-chain/suppliers", { id, name: "TEST ONLY", supplies: ["TEST ONLY"], status: "candidate" });
const invoice = (id: string, more: Value) => rec("invoice", id, "finance/invoices", { id, direction: "issued", issue_date: "2026-12-01", currency: "EUR", lines: [{ description: "TEST ONLY", line_amount: money }], payable_amount: money, ...more });
const goal = rec("goal", "more-regulars", "strategy/goals", { id: "more-regulars", statement: "TEST ONLY", kind: "venture", measures: [{ id: "visits", statement: "TEST ONLY" }] });
const metric = (id: string, of: string) => rec("metric", id, "capabilities/metrics", { id, name: "TEST ONLY", information_need: "TEST ONLY", kind: "base", attribute: "TEST ONLY", unit: "visits", goal: of });
const people = rec("people", "people", "people", { venture: NAME, mode: "team", people: [{ id: "someone-else", name: "TEST ONLY", role: "founder" }, { id: "test-baker", name: "TEST ONLY", role: "founder" }] });
const skill = (id: string, more: Value) => rec("skill", id, "people/skills", { id, name: "TEST ONLY", ...more });
const plan = (competency: string) => rec("training-plan", "spring", "people/training-plans", { id: "spring", name: "TEST ONLY", needs: [{ id: "one", competency }] });
const nightBaker = rec("role", "night-baker", "governance/roles", { id: "night-baker", name: "TEST ONLY", kind: "person", description: "TEST ONLY" }, "night-baker/role.json");
const decision = rec("decision-record", "venture.team", "decisions", { id: "founding-team", question: "TEST ONLY", status: "open" }, "venture.team.decision.json");
const sources = rec("knowledge-sources", "sources", "knowledge", { sources: [{ id: "crm", connector: "github" }], records: { party: "crm" } });
const bug = rec("bug", "late", "product/bugs", { id: "late", title: "TEST ONLY", severity: "P3", status: "fixed", found_in: "1.0.0", fixed_in: "1.0.1" });
/** A business whose every reference finds its record, by each way a value may name one. */
const WHOLE: readonly Rec[] = [
  customer("cafe"), invoice("one", { customer: "cafe" }), goal, metric("by-goal", "more-regulars"), metric("by-measure", "more-regulars/visits"), people, nightBaker, decision,
  skill("baking", { held_by: [{ person: "test-baker" }], needed_by: [{ role: "night-baker" }, { role: "accountant" }], gap: { decision: "founding-team" } }), plan("people/skills/baking"),
];

type Said = { readonly status: number | null; readonly out: string; readonly err: string };
const run = (args: readonly string[], env: Readonly<Record<string, string>> = {}): Promise<Said> => new Promise((done) => {
  const child = spawn(process.execPath, [CHECK, ...args], { env: { ...process.env, NAIVE_DATABASE_URL: undefined, NAIVE_KEY: undefined, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let out = "", err = "";
  child.stdout.setEncoding("utf8").on("data", (x: string) => { out += x; });
  child.stderr.setEncoding("utf8").on("data", (x: string) => { err += x; });
  child.on("close", (status) => { done({ status, out, err }); });
});
const lines = (said: Said, starts: string): readonly string[] => said.out.split("\n").filter((l) => l.startsWith(starts));

/** Writes files into a new folder, checks it, and removes it. The folder's own name reads as the business's id. */
const inFolder = async (files: Readonly<Record<string, unknown>>): Promise<Said> => {
  const at = mkdtempSync(join(tmpdir(), "references-places-")), dir = join(at, NAME);
  try {
    for (const [path, value] of Object.entries({ "venture.json": { id: NAME }, ...files })) { const f = join(dir, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(value)); }
    const said = await run([dir]);
    return { ...said, out: said.out.replaceAll(dir, NAME), err: said.err.replaceAll(dir, NAME) };
  } finally { rmSync(at, { recursive: true, force: true }); }
};
const asFiles = (records: readonly Rec[]) => Object.fromEntries(records.map((r) => [r.path, r.value]));

const pg = await startPostgres();
after(() => { pg.stop(); });
const KEYS = { owner: "test-key-owner", ai: "test-key-assistant", clerk: "test-key-clerk", buyer: "test-key-buyer", other: "test-key-other" } as const;
type Key = keyof typeof KEYS;
/** What a test does as one signed-in connection: writes records in turn, and takes some back. */
type Does = { readonly as?: Key; readonly write: readonly Rec[]; readonly takeBack?: readonly Rec[] };
/** Founds the business, and another one beside it, in a new database. Each does its work through the tables' own door. */
const inDatabase = async (...does: readonly Does[]) => {
  const db = await pg.database();
  const everything = { founder: { "*": ["read", "write", "approve"] } } as const;
  await pg.sql(db, makeTables.pipe(
    Effect.andThen(found({ business: { id: NAME, name: "Test Shop" }, gated: ["supplier"],
      rights: { ...everything, clerk: { invoice: ["read"], supplier: ["read"], metric: ["read"] }, buyer: { invoice: ["read"], supplier: ["read"], "knowledge-sources": ["read"] } },
      people: [{ id: "test-owner", name: "Test Owner", role: "founder", key: KEYS.owner, aiKey: KEYS.ai }, { id: "test-clerk", name: "Test Clerk", role: "clerk", key: KEYS.clerk }, { id: "test-buyer", name: "Test Buyer", role: "buyer", key: KEYS.buyer }] })),
    Effect.andThen(found({ business: { id: "test-neighbour", name: "Test Neighbour" }, gated: [], rights: everything, people: [{ id: "test-other", name: "Test Other", role: "founder", key: KEYS.other }] })),
    Effect.provide(NodeFs)));
  const app = RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 1 })));
  await Effect.runPromise(Effect.gen(function* () {
    const records = yield* Records, sql = yield* SqlClient.SqlClient;
    for (const { as = "owner", write, takeBack = [] } of does) {
      const who = yield* records.connect(KEYS[as]);
      for (const { type, id, value } of write) yield* records.change(who, { type, id, base: 0, value, reads: [] });
      for (const { type, id } of takeBack) yield* records.as(who, sql`select take_back(${type}, ${id}, 1, 'TEST ONLY')`);
    }
  }).pipe(Effect.provide(app)));
  return async (key: string = KEYS.owner): Promise<Said> => {
    const url = pg.url("naive_app", db), said = await run(["--signed-in"], { NAIVE_DATABASE_URL: url, NAIVE_KEY: key });
    for (const secret of [key, url, new URL(url).host]) assert.ok(!(said.out + said.err).includes(secret), `it printed ${secret}`);
    return said;
  };
};

test("a business whose references all find their records passes in a database in the words it passes with in a folder", async () => {
  const kept = await (await inDatabase({ write: WHOLE }))(), folder = await inFolder(asFiles(WHOLE));
  assert.deepEqual(kept, folder);
  assert.equal(kept.status, 0, kept.out + kept.err);
  assert.match(kept.out, /^pass {2}8 references in 1 business each point at a record\n$/);
});

test("a value that points at nothing, a type kept in another system and a reference nothing resolves are said in the same words", async () => {
  const broken = [...WHOLE, sources, bug, invoice("two", { customer: "no-such-customer", supplier: "" }), metric("by-nothing", "more-regulars/spend"),
    skill("glazing", { held_by: [{ person: "no-such-person" }], needed_by: [{ role: "no-such-role" }], gap: { decision: "venture.team" } })];
  const plans = rec("training-plan", "summer", "people/training-plans", { id: "summer", name: "TEST ONLY", needs: [{ id: "one", competency: "strategy/goals/more-regulars" }], actions: [{ id: "course", need: "one", method: "course", provider: "test-school" }] });
  const kept = await (await inDatabase({ write: [...broken, plans] }))(), folder = await inFolder(asFiles([...broken, plans]));
  assert.deepEqual(kept, folder);
  assert.equal(kept.status, 1, kept.out + kept.err);
  assert.deepEqual(lines(kept, "FAIL"), [
    `FAIL  ${NAME}/capabilities/metrics/by-nothing.json: goal names "more-regulars/spend", which is no record of type goal`,
    `FAIL  ${NAME}/finance/invoices/two.json: customer names "no-such-customer", which is no record of type customer`,
    `FAIL  ${NAME}/finance/invoices/two.json: supplier names "", which is no record of type supplier`,
    `FAIL  ${NAME}/people/skills/glazing.json: held_by[].person names "no-such-person", which is no record of type people`,
    `FAIL  ${NAME}/people/skills/glazing.json: needed_by[].role names "no-such-role", which is no record of type role`,
    `FAIL  ${NAME}/people/skills/glazing.json: gap.decision names "venture.team", which is no record of type decision-record`,
    `FAIL  ${NAME}/people/training-plans/summer.json: needs[].competency names "strategy/goals/more-regulars", which is no record of type skill`,
  ]);
  assert.match(lines(kept, "note").join("\n"), /nothing checks bug\.fixed_in[\s\S]*"test-school", a record of type party kept in crm/);
});

test("a record taken back, a draft that waits and a record of another business in the same database are not held", async () => {
  const check = await inDatabase(
    { write: [customer("cafe"), customer("gone"), invoice("one", { customer: "cafe" }), invoice("two", { customer: "gone" }), invoice("three", { customer: "next-door" }), invoice("four", { supplier: "waits" }), invoice("five", { customer: "nobody" })], takeBack: [customer("gone"), invoice("five", {})] },
    { as: "ai", write: [supplier("waits")] },
    { as: "other", write: [customer("next-door"), invoice("theirs", { customer: "nobody-there" })] });
  const said = await check();
  assert.equal(said.status, 1, said.out + said.err);
  assert.deepEqual(lines(said, "FAIL").map((l) => /"([^"]*)"/.exec(l)?.[1]).sort(), ["gone", "next-door", "waits"]);
});

test("a record the signed-in person may not read is said to be unseen, whether it is there or not, and never called missing", async () => {
  const check = await inDatabase({ write: [customer("cafe"), invoice("one", { customer: "cafe" }), invoice("two", { customer: "no-such-customer" }), goal, metric("by-goal", "no-such-goal"), skill("baking", { held_by: [{ person: "no-such-person" }] })] });
  const clerk = await check(KEYS.clerk);
  assert.equal(clerk.status, 0, clerk.out + clerk.err);
  assert.deepEqual(lines(clerk, "FAIL"), []);
  const unseen = lines(clerk, "note").filter((l) => l.startsWith(`note  ${NAME}/`));
  assert.deepEqual(unseen.map((l) => l.replace(/"[^"]*"/, "<value>")), [
    `note  ${NAME}/capabilities/metrics/by-goal.json: goal names <value>, a record of type goal, which test-clerk may not read, so whether it is there is not known`,
    `note  ${NAME}/finance/invoices/one.json: customer names <value>, a record of type customer, which test-clerk may not read, so whether it is there is not known`,
    `note  ${NAME}/finance/invoices/two.json: customer names <value>, a record of type customer, which test-clerk may not read, so whether it is there is not known`,
  ]);
  const unread = /test-clerk may not read (.*), so records of these types were not checked/.exec(clerk.out)?.[1]?.split(", ") ?? [];
  assert.deepEqual(["skill", "customer", "invoice", "supplier", "metric"].map((type) => unread.includes(type)), [true, true, false, false, false], "the types nobody looked at are named, and only those");
  assert.deepEqual(lines(await check(), "FAIL").map((l) => /"([^"]*)"/.exec(l)?.[1]), ["no-such-goal", "no-such-customer", "no-such-person"], "whoever may read everything is told");
});

test("a person who may read a type, and the list of what is kept in another system, is still told of a value that points at nothing", async () => {
  const said = await (await inDatabase({ write: [invoice("one", { customer: "cafe", supplier: "no-such-supplier" })] }))(KEYS.buyer);
  assert.equal(said.status, 1);
  assert.deepEqual(lines(said, "FAIL"), [`FAIL  ${NAME}/finance/invoices/one.json: supplier names "no-such-supplier", which is no record of type supplier`]);
});

test("whoever may not read the list of what is kept in another system is never told that a record is missing, and hears the same whether it is there or not", async () => {
  const kept = rec("knowledge-sources", "sources", "knowledge", { sources: [{ id: "crm", connector: "github" }], records: { supplier: "crm" } });
  const write = [supplier("mill"), invoice("one", { supplier: "mill" }), invoice("two", { supplier: "no-such-supplier" })];
  const inCrm = await inDatabase({ write: [...write, kept] }), nowhere = await inDatabase({ write });
  const clerk = await nowhere(KEYS.clerk);
  assert.equal(clerk.status, 0, clerk.out + clerk.err);
  assert.deepEqual(lines(clerk, `note  ${NAME}/`), [`note  ${NAME}/finance/invoices/two.json: supplier names "no-such-supplier", a record of type supplier that is not here. It may be kept in another system: knowledge-sources says so, and test-clerk may not read that, so whether it is there is not known`]);
  assert.match(clerk.out, /^pass {2}1 references/m);
  assert.deepEqual(await inCrm(KEYS.clerk), clerk, "nothing tells the clerk what the list holds");
  assert.deepEqual([(await inCrm()).status, (await nowhere()).status], [0, 1], "whoever may read the list is told which it is");
});

test("a type with two places is named by its route at either, because a database keeps no place", async () => {
  const jam = rec("product", "jam", "products", { id: "jam", name: "TEST ONLY", description: "TEST ONLY" });
  const recall = (id: string, product: string) => rec("recall", id, "support/recalls", { id, product, hazard: "TEST ONLY", remedy: "refund" });
  const write = [jam, recall("by-id", "jam"), recall("by-route", "products/jam")];
  const kept = await (await inDatabase({ write }))();
  assert.deepEqual(kept, await inFolder(asFiles(write)));
  assert.equal(kept.status, 0, kept.out);
});

test("a record whose id no path of its type can hold is judged all the same, under its type and id", async () => {
  const odd = { ...invoice("odd", { customer: "no-such-customer" }), id: "2026/odd" };
  assert.deepEqual(lines(await (await inDatabase({ write: [odd] }))(), "FAIL"), [`FAIL  ${NAME}/invoice/2026/odd: customer names "no-such-customer", which is no record of type customer`]);
});

test("without a key, a database or an answer it cannot run, and it prints neither the key nor the address", async () => {
  const check = await inDatabase({ write: [] }), unknown = await check("test-key-of-nobody");
  assert.equal(unknown.status, 2, unknown.err); assert.match(unknown.err, /cannot run: .*key/);
  const secret = "test-password", key = KEYS.owner;
  const cases: readonly (readonly [Readonly<Record<string, string>>, RegExp])[] = [
    [{}, /NAIVE_DATABASE_URL.*NAIVE_KEY/], [{ NAIVE_KEY: key }, /NAIVE_DATABASE_URL/], [{ NAIVE_DATABASE_URL: `postgres://naive_app:${secret}@127.0.0.1:1/none` }, /NAIVE_KEY/],
    [{ NAIVE_KEY: key, NAIVE_DATABASE_URL: `postgres://naive_app:${secret}@127.0.0.1:1/none` }, /database/], [{ NAIVE_KEY: key, NAIVE_DATABASE_URL: `not an address ${secret}` }, /database/],
  ];
  for (const [env, words] of cases) {
    const said = await run(["--signed-in"], env);
    assert.equal(said.status, 2, said.out + said.err); assert.match(said.err, words); assert.match(said.err, /^cannot run: [^\n]*\n$/);
    assert.ok(![secret, key].some((s) => (said.out + said.err).includes(s)), "it printed a secret");
  }
  const both = await run([tmpdir(), "--signed-in"], { NAIVE_KEY: key });
  assert.equal(both.status, 2); assert.match(both.err, /folder/);
});

for (const [layout, venture, under] of [["flat", "venture.json", ""], ["hidden", ".naive/business.json", ".naive/records/"]] as const) {
  test(`a child business inside its parent's folder, on the ${layout} layout, neither holds a record for its parent nor is judged as its parent`, async () => {
    const child = "portfolio/test-stall";
    const said = await inFolder({
      ...asFiles([customer("cafe"), invoice("one", { customer: "cafe" }), invoice("two", { customer: "only-the-childs" }), rec("recall", "jam", "support/recalls", { id: "jam", product: "jam", hazard: "TEST ONLY", remedy: "refund", decision: "childs-decision" })]),
      "product/jam.json": { id: "jam" },
      [`${child}/${venture}`]: { id: "test-stall", ...(layout === "hidden" ? { layout } : {}) },
      [`${child}/${under}customers/only-the-childs.json`]: { id: "only-the-childs" },
      // A decision is found in a decisions/ folder at any depth of its own business, so this one would be the parent's if the walk went in.
      [`${child}/${under}decisions/childs.decision.json`]: { id: "childs-decision", question: "TEST ONLY", status: "open" },
      [`${child}/${under}finance/invoices/theirs.json`]: { id: "theirs", customer: "cafe" },
    });
    assert.equal(said.status, 1, said.out + said.err);
    assert.deepEqual(lines(said, "FAIL"), [
      `FAIL  ${NAME}/finance/invoices/two.json: customer names "only-the-childs", which is no record of type customer`,
      `FAIL  ${NAME}/support/recalls/jam.json: decision names "childs-decision", which is no record of type decision-record`,
      `FAIL  ${NAME}/${child}/finance/invoices/theirs.json: customer names "cafe", which is no record of type customer`,
    ]);
  });
}
