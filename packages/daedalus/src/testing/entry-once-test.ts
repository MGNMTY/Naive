// A check has one entry in the corpus (EE-359): a second one with the same id adds nothing and may come to say something else.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CheckEntry } from "./case.ts";
import { coverage } from "./coverage.ts";

const entry = (id: string): CheckEntry => ({ id: `daedalus:${id}`, file: "a.ts", about: "a", run: { _tag: "command", argv: ["node", "a.ts"] } });
const twice = (entries: readonly CheckEntry[]): readonly string[] =>
  coverage({ checkFiles: [], models: new Map() }, entries, [], { about: "a", checks: [], models: [] }).filter((g) => g.problem === "two check entries have this id").map((g) => g.about);

test("a second check entry with the same id is a gap, and entries with ids of their own are none", () => {
  assert.deepEqual(twice([entry("a"), entry("b"), entry("a")]), ["daedalus:a"]);
  assert.deepEqual(twice([entry("a"), entry("b")]), []);
});
