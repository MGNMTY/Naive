// Supply Chain and Service Delivery write their own forecasts, of units and of people, beside Finance's of money (EE-658).
// So each Finance activity that reads a forecast is run here on the business of its example, with forecasts of demand,
// of production and of headcount added for the same months, accounts, products and project, made later than its own.
// What it says and writes must not change by one figure.
//   node packages/naive/src/functions/finance/silent-activities/silent-activities-beside-other-forecasts-test.ts
//   node packages/naive/src/functions/finance/silent-activities/silent-activities-beside-other-forecasts-test.ts 9.1.2.5   only that one
import assert from "node:assert/strict";
import { test } from "node:test";
import { problemsOf } from "./run-one-activity-for-tests.ts";
import { programs } from "../programs.ts";
import { EXAMPLES } from "./examples/index.ts";
import { SILENT_ACTIVITIES } from "./index.ts";
import { elements } from "../elements.ts";
import { resolvedAll } from "../../metamodel/derivations.ts";
import { asRecord } from "../records-of-a-run.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";

const only = process.argv.slice(2), elementOf = new Map(resolvedAll(elements).map((e) => [String(e.id), e]));
/** Kinds that count units or people, each under an id before every other and one after, so no order of reading hides a mix-up. */
const OTHERS = ["demand", "production", "headcount"] as const, FIRST_AND_LAST = ["a", "z"] as const;
const LATER = "2026-03-01";
/** The state in which nothing else is wrong. The other states are the acceptance test's. */
const IN_ORDER = "with every input in order: ";

/** The same forecast, counting units instead of money. */
const inUnits = (own: Forecast, kind: Forecast["kind"], id: string): Forecast => ({
  ...own, id, kind, updated: LATER,
  lines: own.lines.map(({ amount: _amount, ...line }) => ({ ...line, measure: `Test ${kind}`, quantity: 7777 })),
});

let ran = 0;
for (const a of SILENT_ACTIVITIES) {
  const id = String(a.activity), example = EXAMPLES[id], own = (example?.business ?? []).filter((r) => r.record.id === Forecast.id);
  if (!example || !own.length || (only.length && !only.includes(id))) continue;
  ran += 1;
  test(`${id} says the same with other functions' forecasts beside its own`, async () => {
    const e = elementOf.get(id), program = programs.find((p) => p.id === id || id in p.activities);
    assert.ok(e && program, "the element and its program exist");
    const added = own.flatMap((r, i) => OTHERS.filter((kind) => !own.some((o) => o.value["kind"] === kind)).flatMap((kind) => FIRST_AND_LAST.map((first) => {
      const value = inUnits(r.value as unknown as Forecast, kind, `${first}-${kind}-${i}`);
      assert.ok(asRecord(Forecast, value as never), "the added forecast is a valid one");
      return { ...r, id: value.id, value: value as unknown as typeof r.value };
    })));
    const wrong = (await problemsOf(a, { ...example, business: [...example.business, ...added] }, e, program)).filter((w) => w.startsWith(IN_ORDER));
    assert.deepEqual(wrong, []);
  });
}
test("there are activities that read a forecast", () => { assert.ok(only.length || ran > 1); });
