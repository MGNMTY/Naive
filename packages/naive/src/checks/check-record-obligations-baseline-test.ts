// The baseline of the record obligations check is exact: a count above it fails, and a count below it fails until the
// baseline is lowered to it in the same change. Each rule on made-up counts, then the real data model.
//   node packages/naive/src/checks/check-record-obligations-baseline-test.ts
import { runSync } from "../core/effect/run.ts";
import { BASELINE, BASELINE_FILE, checkRecordObligations, countsOf, lowered, over, rowsFor, under, type Baseline } from "./check-record-obligations.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

// Made-up record types: two name no class, and one master type's table is not dated.
const counts = countsOf(rowsFor([
  { id: "goal", data: "master" },
  { id: "an-app-type" },
  { id: "another-app-type" },
], () => ({ stored: true, dated: false, retained: false, owned: false })));
const equal: Baseline = { "dated-versions": 1, "never-dated": 0, "stored-nowhere": 0, unclassed: 2 };

ok("a count equal to the baseline passes", over(counts, equal).length === 0 && under(counts, equal).length === 0, [over(counts, equal), under(counts, equal)]);

const tooLow = { ...equal, unclassed: 1 };
ok("a count above the baseline fails, and is not below it", over(counts, tooLow).length === 1 && under(counts, tooLow).length === 0, [over(counts, tooLow), under(counts, tooLow)]);

const tooHigh = { ...equal, unclassed: 3 };
ok("a count below the baseline fails, and is not above it", under(counts, tooHigh).length === 1 && over(counts, tooHigh).length === 0, [over(counts, tooHigh), under(counts, tooHigh)]);
ok("it says which number to lower, to what, and in which file", under(counts, tooHigh).some((m) => m.includes("unclassed") && m.includes("lower it to 2") && m.includes(BASELINE_FILE)), under(counts, tooHigh));

const swapped = { ...equal, "dated-versions": 0, unclassed: 3 };
ok("one count above and another below both fail, so one obligation never pays for another", over(counts, swapped).length === 1 && under(counts, swapped).length === 1, [over(counts, swapped), under(counts, swapped)]);

ok("--fix lowers a baseline that is too high and never raises one that is too low", JSON.stringify(lowered(counts, swapped)) === JSON.stringify({ ...equal, "dated-versions": 0 }), lowered(counts, swapped));

// The repository as it stands.
const real = runSync(checkRecordObligations());
ok("the real data model's counts equal the baseline today", real.over.length === 0 && real.under.length === 0, [real.over, real.under]);
ok("every obligation a check can read is kept, so its baseline stays at none", BASELINE["dated-versions"] === 0 && BASELINE["never-dated"] === 0 && BASELINE["stored-nowhere"] === 0, BASELINE);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
