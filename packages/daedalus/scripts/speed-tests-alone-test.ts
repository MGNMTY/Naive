// A test that holds real time to a limit is only fair when nothing else runs beside it, so node test.ts runs its step alone
// (`exclusive` in test.ts). Frozen by docs/master/daedalus/builds/speed-tests-run-alone.json.
//   node packages/daedalus/scripts/speed-tests-alone-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { exclusive, steps } from "../../../test.ts";

const root = fileURLToPath(new URL("../../..", import.meta.url));
/** An assertion that a measured time stays under a number: `performance.now() - from < 2_000`, or `took < 5000`. */
const LIMIT = /assert\.ok\((?:performance\.now\(\) - \w+|took) < [\d_]+/;

const timed = steps.filter(([, , args]) => args.some((a) => a.endsWith("-test.ts") && existsSync(`${root}/${a}`) && LIMIT.test(readFileSync(`${root}/${a}`, "utf8"))));

test("the pattern finds a limit on measured time, and no other assertion about a number", () => {
  // Put together here, or this file would count as one that holds time to a limit.
  const claims = (what: string): string => ["assert", `ok(${what})`].join(".");
  assert.match(claims("performance.now() - from < 2_000, 'x'"), LIMIT);
  assert.match(claims("took < 5000, 'too slow'"), LIMIT);
  assert.doesNotMatch(claims("rows.length < 5000"), LIMIT);
});

test("every step whose test holds real time to a limit runs alone", () => {
  assert.ok(timed.length > 0, "there are such steps");
  assert.deepEqual(timed.map(([name]) => name).filter((name) => !exclusive.has(name)), []);
});
