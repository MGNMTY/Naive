#!/usr/bin/env node
// Each metric picks how its figure is worked out: count, sum, average or share. Real commands on a business made with
// init-venture: the metric goes in through the real router, `naive metrics compute` works it out from records on disk,
// and the reading is read back from the business. Every record here says TEST.
//
//   node packages/naive/src/interfaces/tests/metric-computation-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) Reflect.deleteProperty(process.env, k);
process.env.NAIVE_NOW = "2026-12-16T12:00:00Z";
const ws = mkdtempSync(join(tmpdir(), "metric-computation-")), dir = join(ws, "v");
const put = (path: string, body: unknown): void => { const f = join(dir, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(body)); };
type Answer = { ok: boolean; error?: string; result?: { draft?: boolean } };
const write = async (route: string, input: object, actor = "person") => await call({ venture: "v", workspace: ws, route, action: "write", actor, input }) as Answer;
const metric = (id: string, unit: string, source: string, computation?: object): object => ({
  id, name: `TEST ${id}`, information_need: "TEST?", kind: "base", attribute: "TEST", unit, sources: [source], defined_on: "2026-12-01", status: "proposed", ...(computation ? { computation } : {}),
});
const define = (id: string, unit: string, source: string, computation?: object) => write(`capabilities/metrics/${id}`, metric(id, unit, source, computation));
const compute = (id: string) => { const r = spawnSync(process.execPath, [join(src, "interfaces/cli/naive.ts"), "metrics", "compute", id, "--json", "--venture", dir], { encoding: "utf8" }); return { status: r.status, out: r.stdout, err: r.stderr }; };
const kept = (id: string): { value: number; count: number }[] => {
  const at = join(dir, "capabilities/metric-readings");
  return existsSync(at) ? readdirSync(at).filter((f) => f.startsWith(`${id}-2026`)).map((f) => JSON.parse(readFileSync(join(at, f), "utf8")) as { value: number; count: number }) : [];
};
/** Defines the metric, computes it, and says whether exactly this figure was kept. */
const gives = async (name: string, id: string, unit: string, source: string, computation: object, value: number, count: number): Promise<void> => {
  const defined = await define(id, unit, source, computation), run = compute(id), read = kept(id);
  expect(name, defined.ok && run.status === 0 && read.length === 1 && read[0]?.value === value && read[0].count === count, { defined, run, read });
};
/** Defines the metric, computes it, and says whether it was refused in these words with nothing kept. */
const refuses = async (name: string, id: string, unit: string, source: string, computation: object | undefined, words: RegExp): Promise<void> => {
  const defined = await define(id, unit, source, computation), run = compute(id);
  expect(name, defined.ok && run.status !== 0 && words.test(run.err) && kept(id).length === 0, { defined, run, kept: kept(id) });
};

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  expect("init-venture makes the business", init.status === 0, init.stderr);
  const CASES = "test/cases", BILLS = "test/bills", MIXED = "test/mixed", HOLED = "test/holed";
  for (const [i, status] of ["resolved", "resolved", "open", "closed"].entries()) put(`${CASES}/c${i}.json`, { id: `c${i}`, status });
  for (const [i, value] of [0.1, 0.2, 0.6].entries()) put(`${BILLS}/b${i}.json`, { id: `b${i}`, direction: i === 2 ? "issued" : "received", payable_amount: { value, currency: "USD" } });
  put(`${MIXED}/a.json`, { id: "a", payable_amount: { value: 5, currency: "USD" } });
  put(`${MIXED}/b.json`, { id: "b", payable_amount: { value: 5, currency: "EUR" } });
  put(`${HOLED}/a.json`, { id: "a", hours: 5 });
  put(`${HOLED}/b.json`, { id: "b" });
  const AMOUNT = "payable_amount.value", received = { field: "direction", is: ["received"] };

  await gives("a count is how many records there are", "all-cases", "cases", CASES, { function: "count" }, 4, 4);
  await gives("a count of the records that match is a count of those alone", "settled-cases", "cases", CASES, { function: "count", which: { field: "status", is: ["resolved", "closed"] } }, 3, 3);
  await gives("a count that finds none is 0, because that was counted", "lost-cases", "cases", CASES, { function: "count", which: { field: "status", is: ["lost"] } }, 0, 0);
  await gives("a sum adds one field up, and 0.1 and 0.2 make 0.3", "bills-received", "USD", BILLS, { function: "sum", field: AMOUNT, which: received }, 0.3, 2);
  await gives("an average is that sum over how many records", "average-bill", "USD", BILLS, { function: "average", field: AMOUNT }, 0.3, 3);
  await gives("a share is how many of every 100 records match, out of all of them", "resolved-share", "percent", CASES, { function: "share", which: { field: "status", is: ["resolved"] } }, 50, 4);

  await refuses("a metric that does not say how it is worked out gets no figure", "unsaid", "cases", CASES, undefined, /does not say how it is worked out/);
  await refuses("a record without the number stops the sum, and is named", "hours", "hours", HOLED, { function: "sum", field: "hours" }, /test\/holed\/b holds no number at hours/);
  await refuses("two currencies are never added together", "any-money", "money", MIXED, { function: "sum", field: AMOUNT }, /is in (EUR|USD) and .* is (USD|EUR)/);
  await refuses("money in another currency than the metric's own is not added", "euros", "EUR", BILLS, { function: "sum", field: AMOUNT }, /is in USD and its unit is EUR/);
  await refuses("an average of no records is no figure, never 0", "average-lost", "USD", BILLS, { function: "average", field: AMOUNT, which: { field: "direction", is: ["lost"] } }, /no record to take an average of/);

  // The same sources under the same definition date, worked out another way: the kept figure is never handed back as the new one.
  const again = await define("all-cases", "cases", CASES, { function: "count", which: { field: "status", is: ["open"] } }), changed = compute("all-cases");
  expect("a metric worked out another way under the same date is refused, and the first reading stands", again.ok && changed.status !== 0 && /it was worked out as "count", and it now says "count, where status is open"/.test(changed.err) && kept("all-cases").length === 1 && kept("all-cases")[0]?.value === 4, { again, changed, kept: kept("all-cases") });
  const dated = await write("capabilities/metrics/all-cases", { ...metric("all-cases", "cases", CASES, { function: "count", which: { field: "status", is: ["open"] } }), defined_on: "2026-12-16" }), redone = compute("all-cases");
  expect("and once the change is dated, the new figure is kept beside the first", dated.ok && redone.status === 0 && kept("all-cases").map((r) => r.value).sort().join() === "1,4", { dated, redone, kept: kept("all-cases") });
  await define("all-cases", "cases", CASES, { function: "count" });

  const median = await define("median", "USD", BILLS, { function: "median", field: AMOUNT });
  expect("a function that is not on the list is refused when the metric is written", !median.ok, median);
  const noField = await define("no-field", "USD", BILLS, { function: "sum" });
  expect("a sum that names no field is refused when the metric is written", !noField.ok, noField);
  const noWhich = await define("no-which", "percent", CASES, { function: "share" });
  expect("a share that names no records is refused when the metric is written", !noWhich.ok, noWhich);

  // Who picks: a metric in force changes only through a person, so an agent's change waits as a draft.
  const active = { ...metric("all-cases", "cases", CASES, { function: "count" }), status: "active" };
  const inForce = await write("capabilities/metrics/all-cases", active);
  const byAgent = await write("capabilities/metrics/all-cases", { ...active, computation: { function: "count", which: { field: "status", is: ["open"] } } }, "agent");
  const now = JSON.parse(readFileSync(join(dir, "capabilities/metrics/all-cases.json"), "utf8")) as { computation?: { which?: object } };
  expect("an agent cannot change how a metric in force is worked out", inForce.ok && (!byAgent.ok || byAgent.result?.draft === true) && now.computation !== undefined && now.computation.which === undefined, { inForce, byAgent, now });
} finally { rmSync(ws, { recursive: true, force: true }); }
process.exit(failed ? 1 : 0);
