// What the elements that read a record type say about a new version of it, as `naive sets-off --write` prints it (EE-582).
//   node --test packages/naive/src/interfaces/tests/changed-inputs-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { elementId } from "../../core/element-id.ts";
import { hole, proposed, type Element, type Input, type OnChange } from "../../functions/metamodel/element.ts";
import { owed } from "../../records/record-type.ts";
import { changedInputs, changedLines } from "../cli/changed-inputs.ts";

const input = (record: string, changed?: OnChange): Input => ({ record: owed(record, "record-type", "a name a test uses"), place: "inside", ...(changed ? { changed } : {}) });
const element = (id: string, inputs: Element["inputs"]): Element => ({
  id: elementId(id), level: 3, parent: elementId("3.3"), pcf_id: null, verb: { generic: hole("x"), content: hole("x") }, object: hole("x"),
  outputs: hole("x"), output_types: hole("x"), inputs, controls: hole("x"), mechanism: hole("x"), trigger: hole("x"), conditions: hole("x"), purpose: hole("x"), arrows: hole("x"),
});
const made = [
  element("3.3.1", [input("price-list"), input("goal", "leave")]),
  element("3.3.2", proposed([input("price-list", "run-again")], "a test")),
  element("3.3.3", [input("price-list", "leave")]),
  element("3.3.4", [input("price-list", "raise-at-gate")]),
  element("3.3.5", hole("not derived yet")),
];

test("each element that reads the record is answered once, by the word its input states or by the default", () => {
  assert.deepEqual(changedInputs(made, "price-list"), [
    { element: "3.3.1", states: null, owed: "RaiseAtGate" }, { element: "3.3.2", states: "run-again", owed: "RunAgain" },
    { element: "3.3.3", states: "leave", owed: "LeftAlone" }, { element: "3.3.4", states: "raise-at-gate", owed: "RaiseAtGate" },
  ]);
  assert.deepEqual(changedInputs(made, "survey"), [], "a record no element reads owes nothing");
});

test("the lines count each answer, name the elements that state one, and say that nothing acts on them yet", () => {
  assert.deepEqual(changedLines(changedInputs(made, "price-list")), [
    "Element inputs that read it (4): 2 say raise it at the next phase gate (1 by default, because they state nothing), 1 say run again, 1 say leave it. Nothing raises it or starts a run yet",
    "  3.3.2 says run-again", "  3.3.3 says leave", "  3.3.4 says raise-at-gate",
  ]);
});

test("naive sets-off --write prints them for the real elements, and --json carries one row for each", () => {
  const cli = (...args: string[]) => spawnSync("node", [fileURLToPath(new URL("../cli/sets-off.ts", import.meta.url)), ...args], { encoding: "utf8" });
  const text = cli("--write", "product"), json = cli("--write", "product", "--json");
  assert.equal(text.status, 0, text.stderr);
  const rows: readonly { readonly states: string | null; readonly owed: string }[] = JSON.parse(json.stdout).inputs;
  assert.ok(rows.length > 0, "elements read product");
  assert.ok(text.stdout.includes(`Element inputs that read it (${rows.length}): `), text.stdout);
  assert.equal(rows.every((r) => r.states !== null || r.owed === "RaiseAtGate"), true, "an input that states nothing is raised at the gate");
});
