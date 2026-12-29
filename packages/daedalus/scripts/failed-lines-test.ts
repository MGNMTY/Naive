import assert from "node:assert/strict";
import { test } from "node:test";
import { failedLines } from "./failed-lines.ts";

const many = (n: number, word: string): string => Array.from({ length: n }, (_, i) => `${word} ${i}`).join("\n");

test("a finding in the check's own words is shown, and what passed is not", () =>
  assert.deepEqual(failedLines("pass  one\n  warn  two\nmodels/a.cfg: no view names it\n# Subtest: it does not start\nok 3 - it does not start\n", 12), ["models/a.cfg: no view names it"]));
test("where there is too much to show, the lines that name a failure are", () =>
  assert.deepEqual(failedLines(`${many(20, "line")}\nFAIL  the rule\n${many(20, "more")}`, 12), ["FAIL  the rule"]));
test("too much to show and nothing named: the last lines", () =>
  assert.deepEqual(failedLines(many(20, "line"), 2), ["line 18", "line 19"]));
test("a check that failed and printed only passes shows the last of them", () =>
  assert.deepEqual(failedLines("pass  one\npass  two\n", 1), ["pass  two"]));
test("a check that printed nothing shows nothing", () => assert.deepEqual(failedLines("\n", 12), []));
