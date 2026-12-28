// The list of the 13 functions (EE-090) is read without the departments module: every id has its folder, in the
// catalog's order, and a module that only needs the list does not import departments.
//
//   node packages/naive/src/engine/function-list-test.ts

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { functionList } from "./function-list.ts";

const at = (path: string): URL => new URL(`../${path}`, import.meta.url);

test("the list holds the 13 functions EE-090 names, in the catalog's order", () => {
  assert.deepEqual(functionList().map((f) => f.id), [
    "strategy", "products", "marketing-and-sales", "supply-chain", "service-delivery", "customer-service", "human-capital",
    "it", "finance", "assets", "risk-and-compliance", "external-relationships", "capabilities",
  ]);
});

test("every function on the list has its module folder", () => {
  assert.deepEqual(functionList().filter((f) => !existsSync(at(`functions/${f.id}/function.json`))).map((f) => f.id), []);
});

test("a module that only needs the list does not import departments", () => {
  const readers = ["checks/check-team.ts", "engine/need-now.ts", "engine/research-programs.ts", "engine/staffing.ts", "engine/agents/reach.ts", "engine/agents/workers.ts"];
  assert.deepEqual(readers.filter((f) => /from "[./]*\/departments\.ts"/.test(readFileSync(at(f), "utf8"))), []);
});
