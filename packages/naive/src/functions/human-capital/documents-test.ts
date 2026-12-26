// Holds Human Capital's documents to the fields added for them: each value is written through the door of a real local
// Postgres and read back out of the document that fetches it. Every record is made up for the test and says so.
//   node packages/naive/src/functions/human-capital/documents-test.ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { type Made, documentFrom } from "../../engine/document-records.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { OrgUnit } from "../../records/types/org-unit.record.ts";
import { Skill } from "../../records/types/skill.record.ts";
import { TeamPlan } from "../../records/types/team-plan.record.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";

const DB = `naive_hc_docs_${process.pid}`, OWNER = "naive_hc_docs_owner", B = "test-business", KEY = "test-key-founder";
const unit = {
  id: "test-unit", name: "TEST ONLY unit", status: "active", purpose: "TEST ONLY what it is for", unit_of: "test-whole", review_due: "2027-06-30", head: { person: "test-head-person", role: "test-head" },
  posts: [{ id: "test-seat", role: "test-role", person: "test-holder", reports_to: "test-lead", hours_per_week: 13, backup: { person: "test-stand-in", role: "test-stand-in-role" } }],
  remit: { settles: ["TEST ONLY settles"], recommends: ["TEST ONLY recommends"], leaves_out: ["TEST ONLY leaves out"] },
  meets: { how_often: "TEST ONLY each month", enough: "TEST ONLY two", chair: "test-chair" },
};
const skill = { id: "test-skill", name: "TEST ONLY skill", status: "active", needed_by: [{ role: "test-role", level: 2, why: "TEST ONLY why it is needed" }] };
const plan = {
  venture: B,
  roles: [{ id: "test-role", occupant: "person", needed_by: "validation", status: "open", name: "TEST ONLY title", why: "TEST ONLY why the role is there", needed_when: "TEST ONLY ten customers", gap: { found_by: "TEST ONLY count", risk: "TEST ONLY risk", close_by: "hire", owner: "test-founder", by: "2027-03-01" } }],
  reviews: [{ on: "2027-01-15", by: "test-founder", around: "TEST ONLY around", changed: ["TEST ONLY changed"] }],
};

type Copies = Readonly<Record<"org-chart" | "role-descriptions" | "hiring-plan", Made>>;
let empty: Copies, full: Copies, stop = async (): Promise<void> => {};

before(async () => {
  const pg = await startPostgres();
  const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
  await server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => Effect.gen(function* () {
    yield* sql.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
    yield* sql.unsafe(`create database ${DB} owner ${OWNER}`);
  })));
  const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
  await owner.runPromise(makeTables);
  await owner.runPromise(makeRecordTables);
  await owner.runPromise(found({
    business: { id: B, name: "Test business" },
    people: [{ id: `${B}-founder`, name: "Test founder", role: "owner", key: KEY, aiKey: "test-key-ai" }],
    rights: { owner: { "*": ["read", "write", "approve"] } }, gated: [],
  }));
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
  stop = async () => { await app.dispose(); await owner.dispose(); await server.dispose(); pg.stop(); };
  const copy = (id: string) => app.runPromise(Effect.gen(function* () {
    const s = yield* (yield* Records).connect(KEY);
    return yield* documentFrom(s, id, { at: "2027-01-15T10:00:00Z", business: "Test business" });
  }));
  const copies = async (): Promise<Copies> => ({ "org-chart": await copy("org-chart"), "role-descriptions": await copy("role-descriptions"), "hiring-plan": await copy("hiring-plan") });
  const write = (type: RecordHandle, id: string, value: object) => app.runPromise(Effect.gen(function* () {
    const r = yield* Records, s = yield* r.connect(KEY);
    yield* r.change(s, { type: type.id, id, base: 0, value: value as never, reads: [], task: "write" });
  }));
  empty = await copies();
  await write(OrgUnit, unit.id, unit);
  await write(Skill, skill.id, skill);
  await write(TeamPlan, "ours", plan);
  full = await copies();
});
after(() => stop());

type Row = Readonly<Record<string, string>>;
/** The rows of the table in one section, each cell under its heading, without the marks that name the source. */
const rowsOf = (copy: Made, title: string): readonly Row[] => {
  const text = copy.markdown.split(`## ${title}\n`)[1]?.split("\n## ")[0] ?? "";
  const [heads = [], , ...rows] = text.split("\n").filter((l) => l.startsWith("|")).map((l) => l.split("|").slice(1, -1).map((c) => c.replace(/\s*\[\^\d+\]/g, "").trim()));
  return rows.map((cells) => Object.fromEntries(heads.map((h, i) => [h, cells[i] ?? ""])));
};
/** A section shows exactly these rows, each value under its own heading, and no row while there is no record. */
const holds = (kind: keyof Copies, title: string, rows: readonly Row[]): void => {
  assert.deepEqual(rowsOf(full[kind], title), rows, title);
  assert.deepEqual(rowsOf(empty[kind], title), [], "said with no record behind it");
};

test("the organization chart shows each unit, its seats and what each group may decide", () => {
  holds("org-chart", "Units", [{ Unit: "TEST ONLY unit", "What it is for": "TEST ONLY what it is for", "Part of": "test-whole", Head: "test-head-person", "Head's role": "test-head", "Next review": "2027-06-30" }]);
  holds("org-chart", "Seats in each unit", [{ Unit: "TEST ONLY unit", Seat: "test-seat", Role: "test-role", Person: "test-holder", "Reports to": "test-lead", "Hours a week": "13", "Person who stands in": "test-stand-in", "Role that stands in": "test-stand-in-role" }]);
  holds("org-chart", "What each group may decide", [{ Group: "TEST ONLY unit", Settles: "TEST ONLY settles", Recommends: "TEST ONLY recommends", "Leaves out": "TEST ONLY leaves out", Meets: "TEST ONLY each month", Chair: "test-chair" }]);
});
test("the role descriptions show the skills each role needs, by name", () => {
  holds("role-descriptions", "Skills each role needs", [{ Skill: "TEST ONLY skill", Role: "test-role", Level: "2", Why: "TEST ONLY why it is needed" }]);
});
test("the hiring plan shows what each role waits for, how its gap is closed and when the plan was reviewed", () => {
  holds("hiring-plan", "Roles and when they are needed", [{ Role: "test-role", Title: "TEST ONLY title", "Person or agent": "person", "Needed by": "validation", "What has to happen first": "TEST ONLY ten customers", Status: "open", Why: "TEST ONLY why the role is there" }]);
  holds("hiring-plan", "Gaps and how each is closed", [{ Role: "test-role", "Who found it": "TEST ONLY count", "What goes wrong if it stays open": "TEST ONLY risk", "How it is closed": "hire", "Who closes it": "test-founder", By: "2027-03-01" }]);
  holds("hiring-plan", "When the plan was reviewed", [{ On: "2027-01-15", By: "test-founder", Around: "TEST ONLY around", "What changed": "TEST ONLY changed" }]);
});
