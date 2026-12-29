// Whether code tells a value that a text says from one it does not, and a number that was shown from one that was made up.
import assert from "node:assert/strict";
import { test } from "node:test";
import { madeUpNumber, names, numbersIn, says } from "./what-a-text-says.ts";

test("a value is said when it stands by itself, whatever way a person writes it", () => {
  for (const [text, value] of [["It costs 12,000 a year.", 12000], ["about 20kg", 20], ["Due on 9 May.", "2026-05-09"], ["May 9 is the day", "2026-05-09T10:00:00Z"], ["they said “It  tore”", 'It tore.']] as const) assert.ok(says(text, value), `${text} says ${value}`);
  for (const [text, value] of [["It costs 120.", 12], ["version 1.20", 20], ["on 19 May", "2026-05-09"], ["anything", ""], [undefined, "a word"]] as const) assert.ok(!says(text, value), `${text} does not say ${value}`);
});

test("a name is there only as a whole", () => {
  assert.ok(names("USD 1,200 for plan-a.", "plan-a") && names("USD 1,200 for plan-a.", 1200));
  assert.ok(!names("plan-ab and plan-a-2", "plan-a") && !names("12.5", 12) && !names("Éclair", "clair"));
});

test("numbers are read without the words that hold their own, and a list of numbers is no single one", () => {
  assert.deepEqual(numbersIn("Route 66 sold 9,000 of 12.5", ["Route 66"]), [9000, 12.5]);
  assert.deepEqual(numbersIn("in 2026,100 people"), [2026, 100]);
});

test("a number or a day that was not shown is found, however what was shown is nested", () => {
  const shown = { today: "2026-05-09", lines: [{ price: 9000, note: "05 of 40" }] };
  for (const text of ["9,000 on 9 May 2026", "5 of 40 by 2026-05-09", "in 2026-05, 40 of them"]) assert.equal(madeUpNumber(text, shown), null, text);
  for (const text of ["45 in all", "by 2026-05-10", "on 10 May"]) assert.notEqual(madeUpNumber(text, shown), null, text);
});
