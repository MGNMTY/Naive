#!/usr/bin/env node
// A metric's reading through the real router, on a business made with init-venture: the metric and its source are
// records on disk, computeReading works out the figure, and the reading is there to read afterwards.
// metric-reading-test.ts puts its own router in the real one's place, so it cannot see the router refuse the write.
//
//   node packages/naive/src/interfaces/tests/metric-reading-door-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, Exit } from "effect";
import { VentureLayer } from "../../core/effect/runtime.ts";
import { computeReading, type Figure } from "../../engine/metric-reading.ts";
import { metricState, type MetricReadingIn } from "../../engine/kinds/metric-state.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) Reflect.deleteProperty(process.env, k);
process.env.NAIVE_NOW = "2026-12-16T12:00:00Z";
const ws = mkdtempSync(join(tmpdir(), "metric-reading-door-")), dir = join(ws, "v");
const put = (path: string, body: unknown): void => { const f = join(dir, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(body)); };
const readings = join(dir, "capabilities/metric-readings");
const amounts: Figure = (sources) => ({ value: sources.reduce((n, s) => n + (s.record as { amount: number }).amount, 0), count: sources.length });
const compute = () => Effect.runPromiseExit(computeReading(dir, "spend-per-month", amounts).pipe(Effect.provide(VentureLayer(dir))));

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  expect("init-venture makes the business", init.status === 0, init.stderr);
  put("capabilities/metrics/spend-per-month.json", {
    id: "spend-per-month", name: "Spend per month", information_need: "Is spend inside budget?", kind: "base",
    attribute: "money out in a month", unit: "USD", sources: ["finance/spend"], defined_on: "2026-12-01", status: "active",
  });
  put("finance/spend/rent.json", { id: "rent", amount: 1200 });
  put("finance/spend/tools.json", { id: "tools", amount: 300 });

  // The same record through the same router is kept when a person writes it, so a refusal below is about who writes.
  const byPerson = await call({ venture: "v", workspace: ws, route: "capabilities/metric-readings/by-hand", action: "write", actor: "person", input: { id: "by-hand", metric: "spend-per-month", as_of: "2026-12-15", value: 1 } }) as { ok: boolean };
  expect("the router keeps a reading a person writes", byPerson.ok && existsSync(join(readings, "by-hand.json")), byPerson);

  const exit = await compute();
  expect("the router takes the reading Naive's own code computed", Exit.isSuccess(exit), Exit.isFailure(exit) ? exit.cause.toString() : "");
  type Reading = MetricReadingIn & { count: number };
  const readingOf = (e: typeof exit): Reading | null => {
    const kept = Exit.isSuccess(e) ? join(readings, `${e.value}.json`) : "";
    return existsSync(kept) ? JSON.parse(readFileSync(kept, "utf8")) as Reading : null;
  };
  const reading = readingOf(exit);
  expect("the reading is kept, with its figure and its count", reading?.value === 1500 && reading.count === 2, existsSync(readings) ? readdirSync(readings) : "no reading is there");

  // A reading is appended once and never edited: a second one on the same day stands beside the first.
  const day = (): string[] => readdirSync(readings).filter((f) => f.startsWith("spend-per-month-2026-12-16")).sort();
  const written = (): number => statSync(join(readings, day()[0]!)).mtimeMs;
  const before = written();
  await compute();
  expect("the same sources read twice in one day are one reading, written once", day().length === 1 && written() === before, day());
  put("finance/spend/tools.json", { id: "tools", amount: 400 });
  const second = readingOf(await compute());
  expect("a second reading on the same day, after a source changed, is added beside the first", second?.value === 1600 && readingOf(exit)?.value === 1500 && day().length === 2, { second, first: readingOf(exit), day: day() });

  // Two readings of one day, in either order: the state rests on the one computed from the sources as they are now.
  const sourcesNow = new Map(second?.inputs.map((i) => [i.route, i.version]));
  const definition = { status: "active", version: "2026-12-01", direction: "down", bands: { breach: 1550 } } as const;
  const both = [readingOf(exit), second].filter((r) => r !== null);
  const states = [both, [...both].reverse()].map((list) => metricState({ definition, readings: list, sources: sourcesNow }).s);
  expect("the metric's state rests on the newer reading of the day, in whatever order the two are read", both.length === 2 && states.join() === "breach,breach", states);
  put("finance/spend/tools.json", { id: "tools", amount: 500 });
  const later = new Map([...sourcesNow, ["finance/spend/tools", "a version neither reading has"]]);
  expect("and it is stale when neither reading rests on the sources as they are now", metricState({ definition, readings: both, sources: later }).s === "stale", later);

  // The source goes back to what it was: that is the first reading again, not a third one.
  put("finance/spend/tools.json", { id: "tools", amount: 300 });
  const back = await compute();
  const again = metricState({ definition, readings: both, sources: new Map(readingOf(exit)?.inputs.map((i) => [i.route, i.version])) });
  expect("a source that goes back to what it was finds the first reading, and the state rests on it", String(back) === String(exit) && day().length === 2 && again.s === "within", { back: String(back), day: day(), again });

  // A business may hold every agent's write to these readings for a person. A held reading is not kept, so no id comes back.
  put("naive.config.json", { gate: { fail_closed: ["capabilities/metric-readings"] } });
  process.env.NAIVE_NOW = "2026-12-17T12:00:00Z";
  const held = await compute();
  expect("a reading the business holds for a person is not reported as kept", Exit.isFailure(held) && /held for a person/.test(held.cause.toString()), String(held));
  expect("and it is not among the readings", !readdirSync(readings).some((f) => f.includes("2026-12-17")), readdirSync(readings));
} finally { rmSync(ws, { recursive: true, force: true }); }
process.exit(failed ? 1 : 0);
