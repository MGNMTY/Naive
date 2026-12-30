/** The table a record type gets is worked out from its schema, and nothing is dropped. */
import assert from "node:assert";
import { readSchema } from "../../../records/index.ts";
import { copySql, needsExtensions, tableFor, tableSql } from "./table-from-schema.ts";

const schema = (name: string): unknown => readSchema(name);

const cases: readonly (readonly [string, () => void])[] = [
  ["every field of the schema becomes a column or waits in rest", () => {
    const s = schema("competitor") as { properties: Record<string, unknown> };
    const t = tableFor("competitor", s as never);
    const named = new Set([...t.columns.map((c) => c.field), ...t.inRest, "$schema", "id"]);
    for (const field of Object.keys(s.properties)) assert.ok(named.has(field), `${field} is nowhere`);
  }],
  ["a field named after one of Postgres's own words is still a column", () => {
    const t = tableFor("competitor", schema("competitor") as never);
    const f = t.columns.find((c) => c.field === "for");
    assert.equal(f?.name, "for_");
  }],
  ["an object or a mixed array waits in rest rather than being lost", () => {
    const t = tableFor("competitor", schema("competitor") as never);
    assert.ok(t.inRest.includes("price"), "price is an object");
    assert.ok(t.inRest.includes("sources"), "sources is an array of objects");
  }],
  ["a list of plain words becomes a real array column, so SQL can search it", () => {
    const t = tableFor("competitor", schema("competitor") as never);
    assert.equal(t.columns.find((c) => c.field === "does")?.type, "text[]");
  }],
  ["a required field is not null, an optional one is", () => {
    const t = tableFor("competitor", schema("competitor") as never);
    assert.equal(t.columns.find((c) => c.field === "name")?.required, true);
    assert.equal(t.columns.find((c) => c.field === "domain")?.required, false);
  }],
  ["the table carries the business, the version and when we learned it", () => {
    const sql = tableSql(tableFor("competitor", schema("competitor") as never), true);
    for (const part of ["business text not null", "n bigint not null", "known timestamptz", "during daterange"]) {
      assert.ok(sql.includes(part), `${part} is missing`);
    }
  }],
  ["an undated table has a plain key, so a plain foreign key can point at it", () => {
    const sql = tableSql(tableFor("competitor", schema("competitor") as never));
    assert.ok(sql.includes("primary key (business, id)"));
    assert.ok(!sql.includes("during"), "no second clock unless it is asked for");
  }],
  ["a dated table's two rows for one record can never cover the same day", () => {
    const sql = tableSql(tableFor("competitor", schema("competitor") as never), true);
    assert.ok(sql.includes("primary key (business, id, during without overlaps)"));
    assert.ok(needsExtensions.includes("btree_gist"), "that key needs btree_gist");
  }],
  ["a hyphen in a record type is not a hyphen in a table name", () => {
    assert.equal(tableFor("competitor-signals", { properties: {} }).name, "competitor_signals");
  }],
  ["the copy reads a list of words as a list, and keeps the rest", () => {
    const sql = copySql(tableFor("competitor", schema("competitor") as never));
    assert.ok(sql.includes("jsonb_array_elements_text"), "a list of words");
    assert.ok(sql.includes("'price'"), "price is kept in rest");
    assert.ok(sql.includes("after insert or update on version for each row when (new.type = 'competitor')"), "an erased version must refresh the row too");
  }],
  ["the copy never goes backwards", () => {
    assert.ok(copySql(tableFor("competitor", schema("competitor") as never)).includes("n <= excluded.n"));
  }],
  ["a field named after one of ours moves aside, and ours keeps the name", () => {
    const t = tableFor("odd", { properties: { business: { type: "string" }, when: { type: "string" } } });
    assert.equal(t.columns.find((c) => c.field === "business")?.name, "business_");
  }],
  ["two fields that would ask for one column name do not run together", () => {
    const t = tableFor("odd", { properties: { for: { type: "string" }, for_: { type: "string" } } });
    assert.equal(t.columns.length, 1);
    assert.ok(t.inRest.includes("for_"), "the second is kept whole instead");
  }],
  ["a field that names its kind by pointing at another schema still gets a column", () => {
    const words = { enum: ["customer", "investor"] };
    const t = tableFor("pointing", { properties: { audience: { $ref: "audience.schema.json" } } }, () => words as never);
    assert.equal(t.columns.find((c) => c.field === "audience")?.type, "text");
    assert.equal(t.inRest.length, 0);
  }],
  ["a field pointing at a schema that is an object is still kept whole", () => {
    const t = tableFor("pointing", { properties: { price: { $ref: "price.schema.json" } } }, () => ({ type: "object" }) as never);
    assert.equal(t.columns.length, 0);
    assert.ok(t.inRest.includes("price"));
  }],
  ["a field pointing at a schema nobody can read is kept whole, never guessed", () => {
    const t = tableFor("pointing", { properties: { who: { $ref: "gone.schema.json" } } }, () => undefined);
    assert.ok(t.inRest.includes("who"));
  }],
  ["a schema with nothing in it still makes a table", () => {
    const sql = tableSql(tableFor("empty", {}));
    assert.ok(sql.startsWith("create table if not exists empty ("));
  }],
  ["the consent record's table leaves the name consent to a guest's yes to being recorded", () => {
    const t = tableFor("consent", readSchema("consent.schema.json") as never);
    assert.equal(t.name, "consent_answer");
    assert.equal(t.columns.find((c) => c.field === "answer")?.type, "text");
    assert.ok(tableSql(t).startsWith("create table if not exists consent_answer ("));
  }],
];

let held = 0;
for (const [says, run] of cases) {
  try { run(); held += 1; console.log(`pass  ${says}`); }
  catch (e) { console.log(`FAIL  ${says}\n      ${(e as Error).message}`); }
}
console.log(`${held} of ${cases.length} hold`);
if (held !== cases.length) process.exitCode = 1;
