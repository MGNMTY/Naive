// A corpus case holds on tomorrow's tree too. A released kit judges pull requests with its own cases (EE-359), so a case
// that repeats a count of today's tree fails the first pull request that moves the count, even when it moves the right way.
//
//   node --test packages/daedalus/src/testing/counted-cases-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

type Edit = { readonly replace?: string; readonly from?: string };
type Case = { readonly id: string; readonly edits?: readonly Edit[]; readonly says?: string };

const folder = new URL("../../corpus/cases/", import.meta.url);
const cases = readdirSync(folder).filter((f) => f.endsWith(".json")).flatMap((f) => JSON.parse(readFileSync(new URL(f, folder), "utf8")) as Case[]);

/** An edit that finds its place by a count in a list that may only shrink, such as `"strategy": 87`. */
const byCount = (e: Edit): boolean => /\.json$/.test(e.replace ?? "") && /": \d+$/.test(e.from ?? "");

test("no case finds its place by a count of today's tree", () => {
  assert.deepEqual(cases.filter((c) => c.edits?.some(byCount)).map((c) => c.id), []);
});

test("no case expects a count of today's tree in what the check says", () => {
  assert.deepEqual(cases.filter((c) => /: \d{2,} (?:strings|names) /.test(c.says ?? "")).map((c) => c.id), []);
});
