// A test that runs as several steps still runs whole (EE-793): every part of it is a step of the suite, once.
//   node --test packages/daedalus/scripts/steps-in-parts-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { MOST_SHARDS, shardsFor, steps, type Step } from "../../../test.ts";

const file = (args: readonly string[]): string => args.find((a) => a.endsWith(".ts")) ?? "";
/** What is wrong with the parts of the steps: a part missing, there twice, or cut into another number than its neighbours. */
const wrongParts = (list: readonly Step[]): readonly string[] => {
  const parts = new Map<string, string[]>();
  for (const [, , args] of list) {
    const at = args.indexOf("--part");
    if (at >= 0) parts.set(file(args), [...(parts.get(file(args)) ?? []), args[at + 1] ?? ""]);
  }
  return [...parts].flatMap(([name, found]) => {
    const of = Number(found[0]?.split("/")[1]);
    const whole = Array.from({ length: of }, (_, i) => `${i + 1}/${of}`);
    return JSON.stringify([...found].sort()) === JSON.stringify(whole.sort()) ? [] : [`${name}: ${found.join(", ")}`];
  });
};
/** What is wrong with the steps that take the cases of a name, or skip them: one of the two missing. */
const wrongNames = (list: readonly Step[]): readonly string[] => {
  const TAKES = "--test-name-pattern=", SKIPS = "--test-skip-pattern=";
  const of = (flag: string) => list.flatMap(([, , args]) => args.filter((a) => a.startsWith(flag)).map((a) => `${file(args)}: ${a.slice(flag.length)}`)).sort();
  const takes = of(TAKES), skips = of(SKIPS);
  return JSON.stringify(takes) === JSON.stringify(skips) ? [] : [`taken: ${takes.join("; ")}`, `skipped: ${skips.join("; ")}`];
};

test("every part of a split test is a step of the suite, once", () => {
  assert.ok(steps.some(([, , args]) => args.includes("--part")));
  assert.deepEqual(wrongParts(steps), []);
  assert.deepEqual(wrongNames(steps), []);
});

test("a part that is missing, there twice or cut another way is found", () => {
  const part = (p: string): Step => [p, "node", ["a-test.ts", "--part", p]];
  assert.deepEqual(wrongParts([part("1/2"), part("2/2")]), []);
  assert.equal(wrongParts([part("1/2")]).length, 1);
  assert.equal(wrongParts([part("1/2"), part("1/2"), part("2/2")]).length, 1);
  assert.equal(wrongParts([part("1/2"), part("2/3")]).length, 1);
  assert.deepEqual(wrongNames([["a", "node", ["--test-name-pattern=^x", "a-test.ts"]], ["b", "node", ["--test-skip-pattern=^x", "a-test.ts"]]]), []);
  assert.notDeepEqual(wrongNames([["a", "node", ["--test-name-pattern=^x", "a-test.ts"]]]), []);
});

test("the capabilities activities on Postgres run for each of the ten areas, once", () => {
  const areas = steps.flatMap(([, , args]) => file(args).endsWith("capabilities/writes-on-postgres-test.ts") ? args.slice(1) : []);
  assert.deepEqual(areas.toSorted(), Array.from({ length: 10 }, (_, i) => `13.${i + 1}`).toSorted());
});

test("a split test refuses a part it does not have, and runs nothing", () => {
  for (const name of ["packages/create-venture/test.ts", "packages/naive/src/engine/workspace-init-test.ts", "packages/naive/src/functions/capabilities/writes-stand-in-test.ts"]) {
    const ran = spawnSync(process.execPath, [fileURLToPath(new URL(`../../../${name}`, import.meta.url)), "--part", "4/3"], { encoding: "utf8" });
    assert.equal(ran.status, 2, name);
    assert.equal(ran.stdout, "", name);
  }
});

test("the suite fills as many machines as it may, and never more", () => {
  assert.equal(MOST_SHARDS, 10);
  assert.equal(shardsFor(steps), MOST_SHARDS);
  assert.equal(shardsFor([...steps, ...steps, ...steps]), MOST_SHARDS);
});
