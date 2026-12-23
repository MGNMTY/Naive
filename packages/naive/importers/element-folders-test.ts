// Everything about one element is in that element's own folder: its description, and its program, effects and tests beside it.
//
//   node packages/naive/importers/element-folders-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FUNCTIONS } from "../src/core/venture-paths.ts";
import { APQC_NAME } from "../src/functions/metamodel/apqc-names.ts";
import { nestedPath } from "./generate-programs.ts";

const SRC = fileURLToPath(new URL("../src/", import.meta.url));
const functionOf = (id: string): string => FUNCTIONS[Number(id.split(".")[0]) - 1] ?? "";
const at = (id: string): string => ["functions", functionOf(id), id.endsWith(".0") ? "" : nestedPath(id), "element.ts"].filter(Boolean).join("/");

test("every element has a description of its own, in its own folder, and that file describes no other element", () => {
  const ids = Object.keys(APQC_NAME);
  assert.ok(ids.length > 2000, `${ids.length} elements`);
  assert.deepEqual(ids.filter((id) => !existsSync(SRC + at(id))).slice(0, 5), []);
  const wrong = ids.filter((id) => (readFileSync(SRC + at(id), "utf8").match(/^export const (e\d\w*)/gm) ?? []).join() !== `export const e${id.replace(/\.0$/, "").replaceAll(".", "_")}`);
  assert.deepEqual(wrong.slice(0, 5), []);
});

test("no folder keeps one kind of file for every element: no pcf, no programs, no engine/element-code, no central process tests", () => {
  const kept = FUNCTIONS.flatMap((fn) => ["pcf", "programs"].map((d) => `functions/${fn}/${d}`)).concat("engine/element-code", "../test/processes").filter((d) => existsSync(SRC + d));
  assert.deepEqual(kept, []);
});

test("a process's test is beside its program", () => {
  const tests = readdirSync(`${SRC}functions`, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith("/program-test.ts"));
  assert.deepEqual(tests.filter((f) => !existsSync(`${SRC}functions/${f.replace("-test.ts", ".ts")}`)), []);
});
