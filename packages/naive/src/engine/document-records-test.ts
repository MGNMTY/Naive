// A document is made from the records in the business's own tables, on a real Postgres, and says nothing a record
// does not hold.
//   node packages/naive/src/engine/document-records-test.ts
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { NodeFs } from "../core/effect/fs.ts";
import { Records, RecordsLive, type Session } from "../store/postgres/records.ts";
import { startPostgres } from "../store/postgres/postgres-for-tests.ts";
import { found, makeRecordTables, makeTables } from "../store/postgres/tables.ts";
import * as SqlClient from "effect/sql/SqlClient";
import { documentFrom, pathOf, recordsFor } from "./document-records.ts";
import { catalog, type Section } from "./documents.ts";

const DB = `naive_docs_${process.pid}`, OWNER = "naive_docs_owner", B = "magnanimity";
const AT = "2026-12-26T03:00:00Z";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
await server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`)));
await server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`create database ${DB} owner ${OWNER}`)));
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);
await owner.runPromise(found({
  business: { id: B, name: "Magnanimity" },
  people: [
    { id: `${B}-founder`, name: "Test founder", role: "owner", key: "test-key-founder", aiKey: "test-key-founders-ai" },
    { id: `${B}-watcher`, name: "Test investor", role: "investor", key: "test-key-watcher" },
  ],
  rights: { owner: { "*": ["read", "write", "approve"] }, investor: { "value-proposition": ["read"] } },
  gated: ["value-proposition"],
}));

const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
type Needs = "naive/BusinessRecords" | SqlClient.SqlClient;
const as = <A, E>(key: string, work: (r: typeof Records.Service, s: Session) => Effect.Effect<A, E, Needs>) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect(key);
  return yield* work(r, s);
}).pipe(Effect.orDie));
const tried = <A, E>(key: string, work: (r: typeof Records.Service, s: Session) => Effect.Effect<A, E, Needs>) => app.runPromise(Effect.exit(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect(key);
  return yield* work(r, s);
})));
const write = (type: string, id: string, base: number, value: Record<string, unknown>, despite?: string) =>
  as("test-key-founder", (r, s) => r.change(s, { type, id, base, value: value as never, reads: [], task: "write", ...(despite && { despite }) }));
const copy = (key = "test-key-founder", id = "competitive-analysis") =>
  as(key, (_r, s) => documentFrom(s, id, { at: AT, business: "Magnanimity" }));

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${typeof saw === "string" ? saw.slice(0, 400) : JSON.stringify(saw)?.slice(0, 400)}`); }
};

// A path with no `*` is the one record of its type; a path with one is the record's own id.
ok("a pattern with a star becomes the record's own path", pathOf("competitors/*.json", "rival") === "competitors/rival.json");
ok("a pattern with no star stays as it is", pathOf("strategy/value-proposition.json", "ours") === "strategy/value-proposition.json");

// Nothing has been written, so every bound section is missing and nothing is filled in.
const empty = await copy();
ok("with no records every bound section is named as missing", empty.missing.length === 7, empty.missing);
ok("with no records nothing is cited", empty.cited.length === 0, empty.cited);
ok("a missing section says so in the copy", empty.markdown.includes("Still to prepare"), empty.markdown);

// One competitor, written through the door, is in the table.
await write("competitor", "clickup", 0, {
  id: "clickup", name: "ClickUp", kind: "competitor", basis: "public-source", offering: "One app to replace them all",
  does: ["documents beside tasks", "many views of one list"], does_not: ["decide anything on its own"],
  price: { text: "$7 a seat a month" }, stance: "A container a person fills, not a system of record",
});
const one = await copy();
ok("the competitor's name is in the copy", one.markdown.includes("ClickUp"), one.markdown);
ok("the competitor's price is in the copy", one.markdown.includes("$7 a seat a month"), one.markdown);
ok("what it does well is in the copy", one.markdown.includes("documents beside tasks"), one.markdown);
ok("the copy cites the version it was made of", one.cited.some((c) => c.type === "competitor" && c.id === "clickup" && c.n === 1), one.cited);
ok("the sections no record filled are still named", one.missing.includes("value") && !one.missing.includes("competitors"), one.missing);

// A change to the record shows in the next copy, at the next version.
await write("competitor", "clickup", 1, {
  id: "clickup", name: "ClickUp", kind: "competitor", basis: "interview", offering: "One app to replace them all",
  does: ["documents beside tasks", "many views of one list"], does_not: ["decide anything on its own"],
  price: { text: "$10 a seat a month" }, stance: "A container a person fills, not a system of record",
});
const changed = await copy();
ok("the copy follows the record", changed.markdown.includes("$10 a seat a month") && !changed.markdown.includes("$7 a seat a month"), changed.markdown);
ok("the citation moves to the new version", changed.cited.some((c) => c.id === "clickup" && c.n === 2), changed.cited);

// The value proposition is one record of the business, at a path with no star.
// This business has no test plan, so the founder says why it goes live without one (EE-700).
const NO_PLAN = "this test is of the copy, not of the test plan";
await write("value-proposition", "ours", 0, { statement: "A business that runs itself inside limits its founder sets", advantage: "Every document is a view over records nobody typed" }, NO_PLAN);
const valued = await copy();
ok("a one-of-a-kind record is read at its own path", valued.markdown.includes("A business that runs itself"), valued.markdown);
ok("that section is no longer missing", !valued.missing.includes("value"), valued.missing);

// The door decides what a copy can hold: the investor may read the value proposition and nothing else.
const watched = await copy("test-key-watcher");
ok("a person who may not read the competitors gets a copy without them", !watched.markdown.includes("ClickUp"), watched.markdown);
ok("that section is withheld from them, not called unwritten", watched.withheld.includes("competitors") && !watched.missing.includes("competitors"), { withheld: watched.withheld, missing: watched.missing });
ok("what they may read is still there", watched.markdown.includes("A business that runs itself"), watched.markdown);
ok("their copy cites only what they read", watched.cited.every((c) => c.type === "value-proposition"), watched.cited);


// A record taken back is not in the copy, even though its versions are still in the history.
await write("competitor", "closed", 0, {
  id: "closed", name: "A rival that shut down", kind: "competitor", basis: "public-source", offering: "Gone",
  does: ["nothing now"], price: { text: "none" }, stance: "Out of the market",
});
const before = await copy();
ok("a rival is in the copy before it is taken back", before.markdown.includes("A rival that shut down"), before.markdown);
await as("test-key-founder", (r, s) => r.as(s, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`select take_back('competitor', 'closed', 1, 'written in error')`)));
const after = await copy();
ok("a record taken back is not in the copy", !after.markdown.includes("A rival that shut down"), after.markdown);
ok("a record taken back is not cited", !after.cited.some((c) => c.id === "closed"), after.cited);

// What a run drafted and nobody has approved is not in the copy.
const waiting = await as("test-key-founders-ai", (r, s) => r.change(s, {
  type: "value-proposition", id: "ours", base: 1, task: "draft",
  value: { statement: "A wording the founder has not seen", advantage: "Nor this one" } as never,
  reads: [],
}));
ok("the run's write waits for a person", "waits" in waiting, waiting);
const pending = await copy();
ok("a draft waiting for approval is not in the copy", !pending.markdown.includes("a wording the founder has not seen".replace("a ", "A ")), pending.markdown);
ok("the copy still shows the version the founder approved", pending.markdown.includes("A business that runs itself"), pending.markdown);
ok("it still cites that version, not the draft", pending.cited.some((c) => c.type === "value-proposition" && c.n === 1), pending.cited);

// Two records of a one-of-a-kind type would both answer to one path, which is refused rather than guessed at.
await write("value-proposition", "second", 0, { statement: "Another statement", advantage: "Another advantage" }, NO_PLAN);
const both = await tried("test-key-founder", (_r, s) => recordsFor(s, "competitive-analysis"));
ok("two records at one path are refused", both._tag === "Failure" && JSON.stringify(both.cause).includes("two-records-at-one-path"), both._tag === "Failure" ? JSON.stringify(both.cause).slice(0, 300) : both);

// The section filter (docs/master/builds/section-filter.json) on real tables: a section bound to the document's subject
// reads the one party's records its own artifact record names. Every party is a test party and says so in its name.
const A = "Test Client A (a test party)", OTHER = "Test Client B (a test party)";
for (const [x, name] of [["a", A], ["b", OTHER]] as const) {
  await write("party", `test-client-${x}`, 0, { id: `test-client-${x}`, kind: "organization", name });
  await write("customer", `test-client-${x}-customer`, 0, { id: `test-client-${x}-customer`, name, party: `test-client-${x}` });
  await write("service-engagement", `test-engagement-${x}`, 0, { id: `test-engagement-${x}`, client: `test-client-${x}-customer`, title: `Work for ${name}`, status: "active",
    deliverables: [{ id: "test-deliverable", description: "A test deliverable", acceptance: "A test", status: "planned" }] });
}
const agreement = (sections: readonly Partial<Section>[]) => {
  const c = catalog();
  c.kinds.push({ ...c.kinds.find((k) => k.id === "memo")!, id: "test-agreement", title: "Test agreement", audience: ["customer"],
    sections: sections.map((s) => ({ id: "engagement", title: "Engagement", from: "service-delivery/engagements/*.json", field: "title", ...s }) as Section) });
  return c;
};
const bound = { where: [{ field: "client", subject: true as const }] };
const forCustomer = (sections: readonly Partial<Section>[], key = "test-key-founder") => tried(key, (_r, s) =>
  documentFrom(s, "test-agreement", { at: AT, business: "Magnanimity", from: agreement(sections), audience: { id: "customer", title: "Customer", clearance: "partner", levelOf: () => "partner" } }));
const ruleOf = (e: Awaited<ReturnType<typeof forCustomer>>): string | undefined => (e._tag === "Failure" ? /"rule":"([a-z-]+)"/.exec(JSON.stringify(e.cause))?.[1] : undefined);
const madeOf = (e: Awaited<ReturnType<typeof forCustomer>>) => (e._tag === "Success" ? e.value : undefined);

ok("a document whose own record is not written yet is refused for want of a subject", ruleOf(await forCustomer([bound])) === "no-subject", await forCustomer([bound]));
ok("a section for someone outside that is tied to nobody is refused", ruleOf(await forCustomer([{}])) === "unbound-outside-section", await forCustomer([{}]));
const named = (base: number, readers: readonly string[]) => write("artifact", "test-agreement-reading-copy-for-customer", base,
  { id: "test-agreement-reading-copy-for-customer", kind: "document", title: "Test agreement", document_kind: "test-agreement", audience: ["customer"], readers, built_at: AT, built_from: [{ record: "venture.json" }] });
await named(0, ["parties/test-client-a.json"]);
const forA = madeOf(await forCustomer([bound]));
ok("the copy for one client shows that client's engagement and no other's", forA?.markdown.includes(`Work for ${A}`) === true && !forA.markdown.includes(OTHER) && !forA.markdown.includes("test-engagement-b"), forA ?? await forCustomer([bound]));
ok("and it is made of that one record", JSON.stringify(forA?.cited.map((c) => `${c.type} ${c.id}`)) === '["service-engagement test-engagement-a"]', forA?.cited);
await named(1, ["parties/test-client-a.json", "parties/test-client-b.json"]);
ok("a document for two parties has no one subject and is refused", ruleOf(await forCustomer([bound])) === "no-subject", await forCustomer([bound]));
await named(2, ["parties/test-client-b.json"]);
const claimed = await tried("test-key-founder", (_r, s) => documentFrom(s, "test-agreement", { at: AT, business: "Magnanimity", from: { ...agreement([bound]), kinds: agreement([bound]).kinds.map((k) => (k.id === "test-agreement" ? { ...k, audience: ["customer", "founder"] } : k)) },
  audience: { id: "founder", title: "Founder", clearance: "internal", levelOf: () => "internal" } }));
ok("a session that only claims the founder audience is not given every client's records: the copy is refused (EE-659)", ruleOf(claimed) === "no-subject", claimed);
const picked = madeOf(await forCustomer([{ id: "closed", title: "Closed work", where: [{ field: "status", is: "cancelled" }], everyone: true, because: "A test reason." }]));
ok("a section that selected nothing says so, and is neither missing nor withheld", picked?.markdown.includes("_None on record._") === true && picked.missing.length === 0 && picked.withheld.length === 0, picked ?? "refused");
ok("a person with no right to the records a bound section reaches through reads none of them", !JSON.stringify(await forCustomer([bound], "test-key-watcher")).includes("Work for"), await forCustomer([bound], "test-key-watcher"));

console.log(`${pass} passed, ${fail} failed`);
await app.dispose(); await owner.dispose(); await server.dispose(); pg.stop();
process.exit(fail ? 1 : 0);
