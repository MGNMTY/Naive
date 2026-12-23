// The folder reader (records-folder.ts): the suite every reader passes, then what is true only of files. How a file's
// path gives its id, for every record type the data model keeps as JSON; the layouts a business's folder can have; and
// what a type kept another way answers.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Cause, Effect, Exit, Layer, Option } from "effect";
import { IoError } from "../core/effect/errors.ts";
import { memoryFs, MemoryFs, NodeFs, VentureFs } from "../core/effect/fs.ts";
import { BUSINESS, ventureFile } from "../core/venture-paths.ts";
import { isOwed, isRecordRef, type RecordHandle } from "../records/record-type.ts";
import { Activity } from "../records/types/activity.record.ts";
import { DataStream } from "../records/types/data-stream.record.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { Department } from "../records/types/department.record.ts";
import { JudgeAnswer } from "../records/types/judge-answer.record.ts";
import { Product } from "../records/types/product.record.ts";
import { Reception } from "../records/types/reception.record.ts";
import { Recipe } from "../records/types/recipe.record.ts";
import { Request } from "../records/types/request.record.ts";
import { ValidationProblem } from "../records/types/validation-problem.record.ts";
import { FolderRecords, idAt, placesOf } from "./records-folder.ts";
import { recordsSuite, type Held } from "./tests/records-cases.ts";
import { Records, RecordsUnavailable, RecordUnreadable } from "./records.ts";

const DIR = "/w/v";
/** A place with its wildcards filled, one part of the id each. */
const fill = (place: string, parts: readonly string[]): string => { let i = 0; return place.replace(/\*\*\/|\*/g, (m) => (m === "**/" ? `${parts[i++]}/` : parts[i++]!)); };
const pathOf = (h: Held): string => `${DIR}/${fill(placesOf(h.type)[0]!, [h.id])}`;
const over = (files: Record<string, string>) => FolderRecords(DIR).pipe(Layer.provide(MemoryFs(files)));
recordsSuite("records kept as files", (held) => over(Object.fromEntries(held.map((h) => [pathOf(h), h.text]))));

const read = <A, E>(layer: Layer.Layer<"naive/Records">, eff: Effect.Effect<A, E, "naive/Records">) => Effect.runPromiseExit(Effect.provide(eff, layer));
const ok = <A, E>(exit: Exit.Exit<A, E>): A => { assert.ok(Exit.isSuccess(exit), Exit.isFailure(exit) ? exit.cause.toString() : ""); return exit.value; };
const list = (type: RecordHandle) => Effect.flatMap(Records, (r) => r.list(type));
const get = (type: RecordHandle, id: string) => Effect.flatMap(Records, (r) => r.get(type, id));
const ids = async (files: Record<string, string>, type: RecordHandle) => ok(await read(over(files), list(type))).map((r) => r.id);
const errorOf = <A, E>(exit: Exit.Exit<A, E>): E => { assert.ok(Exit.isFailure(exit), "it was read"); return Option.getOrThrow(Cause.findErrorOption(exit.cause)); };

const TYPES = new URL("../records/types/", import.meta.url);
const handles: RecordHandle[] = [];
for (const f of readdirSync(TYPES).filter((n) => n.endsWith(".record.ts"))) {
  const m: Record<string, unknown> = await import(new URL(f, TYPES).href);
  for (const h of Object.values(m)) if (isRecordRef(h) && !isOwed(h)) handles.push(h);
}

test("every record type kept as JSON gives back, by one id, the record kept at each of its places", async () => {
  let places = 0;
  for (const type of handles) {
    for (const place of placesOf(type)) {
      if (!place.endsWith(".json")) continue;
      places++;
      const parts = (place.match(/\*\*\/|\*/g) ?? []).map((_, i) => `p${i}`);
      const path = fill(place, parts);
      const id = parts.length > 0 ? parts.join("/") : path.replace(/^.*\//, "").replace(/\.json$/, "");
      const layer = over({ [`${DIR}/${path}`]: "{\"kept\":true}" });
      assert.deepEqual(ok(await read(layer, list(type))).map((r) => r.id), [id], `${type.id} at ${path}`);
      assert.ok(Option.isSome(ok(await read(layer, get(type, id)))), `${type.id}/${id} at ${path}`);
    }
  }
  assert.ok(places > 200, `only ${places} places were tried`);
});
test("an id is what the wildcards stand for, so a suffix is not part of it and each folder is", () => {
  assert.equal(idAt("decisions/*.decision.json", "decisions/venture.team.decision.json"), "venture.team");
  assert.equal(idAt("departments/*/*/department.json", "departments/it/data/department.json"), "it/data");
  assert.equal(idAt("strategy/problem.json", "strategy/problem.json"), "problem");
  assert.equal(idAt("**/*.reception.json", "home.reception.json"), "home");
  assert.equal(idAt("**/*.reception.json", "marketing/site/home.reception.json"), "marketing/site/home");
  assert.equal(idAt("decisions/*.decision.json", "decisions/a.impact.json"), null);
  assert.equal(idAt("operations/activity/*.json", "operations/activity/deep/a.json"), null);
});
test("a file another record type keeps in the same folder is not taken for a record of this one", async () => {
  assert.deepEqual(await ids({ [`${DIR}/decisions/a.decision.json`]: "{}", [`${DIR}/decisions/a.impact.json`]: "{}" }, DecisionRecord), ["a"]);
  assert.deepEqual(await ids({ [`${DIR}/operations/activity/a.json`]: "{}", [`${DIR}/operations/activity/_summary.json`]: "{}" }, Activity), ["a"]);
});
test("records kept at two depths of one type have two ids", async () => {
  assert.deepEqual(await ids({ [`${DIR}/departments/it/department.json`]: "{}", [`${DIR}/departments/it/data/department.json`]: "{}" }, Department), ["it", "it/data"]);
});
test("a type with an older place is read from either, and an id kept at both fails naming both files", async () => {
  assert.deepEqual(await ids({ [`${DIR}/purpose/validation/problem.json`]: "{}" }, ValidationProblem), ["problem"]);
  assert.deepEqual(await ids({ [`${DIR}/product/a.json`]: "{}", [`${DIR}/products/b.json`]: "{}" }, Product), ["a", "b"]);
  const both = over({ [`${DIR}/money/_streams/bank/stream.json`]: "{\"a\":1}", [`${DIR}/customers/_streams/bank/stream.json`]: "{\"a\":2}" });
  for (const exit of [await read(both, list(DataStream)), await read(both, get(DataStream, "bank"))]) {
    const e = errorOf(exit as Exit.Exit<unknown, unknown>);
    assert.ok(e instanceof RecordUnreadable);
    assert.equal(e.id, "bank");
    assert.match(e.why, /customers\/_streams\/bank\/stream\.json.*money\/_streams\/bank\/stream\.json/);
  }
});
test("a business kept inside another business's folder keeps its own records", async () => {
  assert.deepEqual(await ids({ [`${DIR}/venture.json`]: "{}", [`${DIR}/marketing/home.reception.json`]: "{}", [`${DIR}/inner/venture.json`]: "{}", [`${DIR}/inner/marketing/other.reception.json`]: "{}", [`${DIR}/node_modules/x/y.reception.json`]: "{}" }, Reception), ["marketing/home"]);
});
test("a type kept as log lines or as code says so, and is never an empty list", async () => {
  for (const type of [JudgeAnswer, Recipe]) {
    for (const exit of [await read(over({}), list(type)), await read(over({}), get(type, "a"))]) {
      const e = errorOf(exit as Exit.Exit<unknown, unknown>);
      assert.ok(e instanceof RecordUnreadable);
      assert.equal(e.record_type, type.id);
      assert.equal(e.id, null);
    }
  }
});
test("a file that is there and will not open fails as unavailable, not as missing and not as broken", async () => {
  const path = `${DIR}/operations/requests/a.json`;
  const shut = { ...memoryFs({ [path]: "{}" }), readText: () => Effect.fail(new IoError({ path, op: "read", cause: new Error("no access") })) };
  const layer = FolderRecords(DIR).pipe(Layer.provide(Layer.succeed(VentureFs, shut)));
  for (const exit of [await read(layer, list(Request)), await read(layer, get(Request, "a"))]) assert.ok(errorOf(exit as Exit.Exit<unknown, unknown>) instanceof RecordsUnavailable);
});
for (const layout of ["flat", "structured", "hidden", "src"] as const) {
  test(`records are found where a ${layout} business keeps them`, async () => {
    const dir = mkdtempSync(join(tmpdir(), "naive-records-"));
    const put = (path: string, text: string) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); };
    try {
      put(join(dir, layout === "hidden" ? BUSINESS : "venture.json"), JSON.stringify({ layout }));
      for (const p of ["operations/requests/a.json", "strategy/problem.json", "marketing/home.reception.json"]) put(ventureFile(dir, p), "{}");
      const layer = FolderRecords(dir).pipe(Layer.provide(NodeFs));
      const at = async (type: RecordHandle) => ok(await read(layer, list(type))).map((r) => r.id);
      assert.deepEqual([await at(Request), await at(ValidationProblem), await at(Reception)], [["a"], ["problem"], ["marketing/home"]]);
      assert.ok(Option.isSome(ok(await read(layer, get(Request, "a")))));
    } finally { rmSync(dir, { recursive: true }); }
  });
}
