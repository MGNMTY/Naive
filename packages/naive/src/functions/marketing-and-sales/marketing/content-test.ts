// Tests marketing content as a record type: every example page, read into a record, matches its schema, and a page that
// breaks one of its rules does not.
//
//   node packages/naive/src/functions/marketing-and-sales/marketing/content-test.ts

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Schema } from "effect";
import { MarketingContent } from "../../../records/types/marketing-content.record.ts";
import { decodeText } from "../../../records/text-record.ts";

let failed = 0;
const test = (name: string, fn: () => void): void => { try { fn(); console.log(`pass  ${name}`); } catch (e) { failed++; console.log(`FAIL  ${name}: ${(e as Error).message}`); } };
const decode = Schema.decodeUnknownSync(MarketingContent.view());

const root = new URL("../../../records/examples/", import.meta.url).pathname;
const pages = readdirSync(root, { recursive: true }).map(String).filter((f) => /marketing\/content\/.*\.mdx$/.test(f));
const idOf = (f: string) => f.replace(/^.*marketing\/content\//, "").replace(/\.mdx$/, "");

test("every example page is a marketing content record", () => {
  assert.ok(pages.length > 0, "there are example pages");
  for (const f of pages) assert.equal(decode(decodeText(readFileSync(join(root, f), "utf8"), idOf(f)).record).id, idOf(f));
});

const draft = { id: "home/what", variant_of: "strategy/problem.json#statement", audience: "customer", publish: false, body: "Words." };
const approved = { ...draft, publish: true, approved_by: "p-sam", approved_at: "2026-12-01T09:00:00Z" };
test("a draft and an approved page both match, for one audience or several, on one channel or several", () => {
  for (const r of [draft, approved, { ...draft, audience: ["customer", "partner"], channel: ["site", "newsletter"] }, { ...draft, channel: "site" }]) assert.deepEqual(decode(r), r);
});

const { variant_of: _source, ...noSource } = draft, { approved_by: _who, ...noName } = approved;
for (const [why, bad] of Object.entries({
  "names no internal record": noSource,
  "is published with nobody's name on it": noName,
  "carries an approval while it is not published": { ...approved, publish: false },
  "is for an audience nobody listed": { ...draft, audience: "everyone" },
  "has no words": { ...draft, body: "" },
  "has a field the type does not know": { ...draft, title: "x" },
  "says publish as text": { ...draft, publish: "true" },
  "has an id that climbs out of its folder": { ...draft, id: "../secret" },
})) test(`a page is refused when it ${why}`, () => { assert.throws(() => decode(bad)); });

if (failed) { console.log(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
