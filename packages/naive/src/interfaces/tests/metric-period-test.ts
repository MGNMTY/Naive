#!/usr/bin/env node
// A metric that covers a period: it names the date that puts a record in it (`dated_by`), and the period is the
// calendar day, week, month, quarter or year it is read by, in the business's own time zone. Real commands on a
// business made with init-venture, with the metric written through the real router. Every record here says TEST.
//
//   node packages/naive/src/interfaces/tests/metric-period-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ventureFile } from "../../core/venture-paths.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) Reflect.deleteProperty(process.env, k);
process.env.NAIVE_NOW = "2026-12-16T12:00:00Z";
const ws = mkdtempSync(join(tmpdir(), "metric-period-")), dir = join(ws, "v");
const put = (path: string, body: unknown): void => { const f = join(dir, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(body)); };
type Reading = { value: number; count: number; as_of: string; period_start?: string; undated?: number };
const define = async (id: string, computation: object, frequency: string | null = "monthly", defined_on = "2025-01-01", unit = "USD", source = "test/bills") => await call({ venture: "v", workspace: ws, route: `capabilities/metrics/${id}`, action: "write", actor: "person", input: {
  id, name: `TEST ${id}`, information_need: "TEST?", kind: "base", attribute: "TEST", unit, sources: [source], defined_on, status: "proposed", computation, ...(frequency === null ? {} : { frequency }),
} }) as { ok: boolean; error?: string };
const compute = (id: string, ...more: string[]): { status: number | null; err: string; reading: Reading | null } => {
  const r = spawnSync(process.execPath, [join(src, "interfaces/cli/naive.ts"), "metrics", "compute", id, "--json", "--venture", dir, ...more], { encoding: "utf8" });
  return { status: r.status, err: r.stderr, reading: r.status === 0 ? JSON.parse(r.stdout) as Reading : null };
};
const is = (r: { reading: Reading | null }, want: Partial<Reading>): boolean => r.reading !== null && Object.entries(want).every(([k, v]) => r.reading?.[k as keyof Reading] === v);
const keptOf = (id: string): number => { const at = join(dir, "capabilities/metric-readings"); return existsSync(at) ? readdirSync(at).filter((f) => f.startsWith(`${id}-2`)).length : 0; };
const refused = (r: { status: number | null; err: string }, id: string, words: RegExp): boolean => r.status !== 0 && words.test(r.err) && keptOf(id) === 0;

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  const venture = ventureFile(dir, "venture.json");
  writeFileSync(venture, JSON.stringify({ ...JSON.parse(readFileSync(venture, "utf8")) as object, timeZone: "America/New_York" }));
  expect("init-venture makes the business", init.status === 0, init.stderr);
  const bill = (n: string, value: number, dates: object): void => put(`test/bills/${n}.json`, { id: n, amount: value, currency: "USD", ...dates });
  bill("dec-first", 1, { issued: "2026-12-01", due: "2027-01-05" });
  bill("dec-second", 2, { issued: "2026-12-15", due: "2026-12-30" });
  bill("nov", 4, { issued: "2026-11-30", due: "2026-12-10" });
  bill("last-year", 8, { issued: "2025-12-15", due: "2025-12-31" });
  bill("no-date", 16, { issued: null });
  const SUM = { function: "sum", field: "amount" };

  await define("billed", { ...SUM, dated_by: "issued" });
  const december = compute("billed");
  expect("this month's figure is from the records whose named date is in this month", is(december, { value: 3, count: 2, period_start: "2026-12-01", as_of: "2026-12-16" }), december);
  expect("a record without the date is left out, and the reading says how many were", is(december, { undated: 1 }), december);
  await define("falls-due", { ...SUM, dated_by: "due" });
  const due = compute("falls-due");
  expect("another date on the same records gives its own figure", is(due, { value: 6, count: 2 }), due);
  const november = compute("billed", "--on", "2026-11-10");
  expect("a past month is worked out from its own records, and its reading is of its last day", is(november, { value: 4, count: 1, period_start: "2026-11-01", as_of: "2026-11-30" }), november);

  for (const [frequency, value, start, on, end] of [
    ["daily", 2, "2026-12-15", "2026-12-15", "2026-12-15"], ["weekly", 2, "2026-12-14", "2026-12-16", "2026-12-16"], ["quarterly", 7, "2026-10-01", "2026-12-16", "2026-12-16"],
    ["yearly", 7, "2026-01-01", "2026-12-16", "2026-12-16"], ["weekly", 0, "2025-12-29", "2026-01-01", "2026-01-04"], ["quarterly", 8, "2025-10-01", "2025-11-02", "2025-12-31"],
  ] as const) {
    const id = `billed-${frequency}`;
    await define(id, { ...SUM, dated_by: "issued" }, frequency);
    const r = compute(id, "--on", on);
    expect(`a ${frequency} metric covers the calendar period that holds ${on}`, is(r, { value, period_start: start, as_of: end }), r);
  }

  put("test/visits/late.json", { id: "late", at: "2026-12-01T03:00:00Z" });
  put("test/visits/early.json", { id: "early", at: "2026-12-01T06:00:00Z" });
  await define("visits", { function: "count", dated_by: "at" }, "monthly", "2025-01-01", "visits", "test/visits");
  const visits = compute("visits");
  expect("a time is read in the business's own time zone: 03:00 UTC on December 1 is still November in New York", is(visits, { value: 1 }), visits);

  await define("spelled-wrong", { ...SUM, dated_by: "isued" });
  const wrong = compute("spelled-wrong");
  expect("when no record has the date there is no figure, never a 0", refused(wrong, "spelled-wrong", /no record holds a date at isued/), wrong);
  put("test/odd/a.json", { id: "a", amount: 1, issued: "soon" });
  await define("odd", { ...SUM, dated_by: "issued" }, "monthly", "2025-01-01", "USD", "test/odd");
  const odd = compute("odd");
  expect("a value that is no date stops the figure, and the record is named", refused(odd, "odd", /test\/odd\/a holds "soon" at issued, which is not a date/), odd);
  put("test/odd/a.json", { id: "a", amount: 1, issued: "2026-02-31" });
  const noSuchDay = compute("odd");
  expect("nor is a day that is on no calendar", refused(noSuchDay, "odd", /"2026-02-31" at issued, which is not a date/), noSuchDay);
  for (const frequency of [null, "per-run"]) {
    const id = `no-period-${frequency ?? "none"}`;
    await define(id, { ...SUM, dated_by: "issued" }, frequency);
    const r = compute(id);
    expect(`a metric read ${frequency ?? "at no stated times"} has no calendar period, so it gets no figure`, refused(r, id, /frequency/), r);
  }

  await define("new-rule", { ...SUM, dated_by: "issued" }, "monthly", "2026-12-01");
  const before = compute("new-rule", "--on", "2026-11-10");
  expect("a month that was over before the definition took force is not worked out under it", refused(before, "new-rule", /took force on 2026-12-01/), before);
  const ahead = compute("new-rule", "--on", "2027-01-10");
  expect("a period that has not begun has no figure", refused(ahead, "new-rule", /has not begun/), ahead);
  const noDay = compute("new-rule", "--on", "soon");
  expect("--on takes a day", refused(noDay, "new-rule", /--on takes a day/), noDay);

  await define("billed", { ...SUM, dated_by: "due" });
  const swapped = compute("billed");
  expect("naming another date without dating the change is refused", swapped.status !== 0 && /by month of issued.*by month of due/.test(swapped.err) && keptOf("billed") === 2, swapped);
  await define("all-time", SUM);
  const all = compute("all-time"), on = compute("all-time", "--on", "2026-11-10");
  expect("a metric that names no date still covers every record, and says no period", is(all, { value: 31, count: 5 }) && all.reading?.period_start === undefined && all.reading?.undated === undefined, all);
  expect("and asking it for one period is refused", on.status !== 0 && /names no date/.test(on.err), on);
} finally { rmSync(ws, { recursive: true, force: true }); }
process.exit(failed ? 1 : 0);
