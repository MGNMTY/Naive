// Computing a metric reading (B17 section 6). Build spec b17-metric-state, tests 8 to 10, written before the bodies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Exit } from "effect";
import { MemoryFs } from "../core/effect/fs.ts";
import { useRouter, type RouterArgs } from "../core/effect/router-port.ts";
import { KINDS } from "./kinds/index.ts";
import { computeReading, type Figure } from "./metric-reading.ts";

const DIR = "/v";
process.env.NAIVE_NOW = "2026-12-16T12:00:00Z";
const metric = {
  id: "spend-per-month", name: "Spend per month", information_need: "Is spend inside budget?", kind: "base",
  attribute: "money out in a month", unit: "USD", sources: ["finance/spend"], defined_on: "2026-12-01", status: "active",
};
const files = {
  [`${DIR}/capabilities/metrics/spend-per-month.json`]: JSON.stringify(metric),
  [`${DIR}/finance/spend/rent.json`]: JSON.stringify({ id: "rent", amount: 1200 }),
  [`${DIR}/finance/spend/tools.json`]: JSON.stringify({ id: "tools", amount: 300 }),
};
const sum: Figure = (sources) => ({ value: sources.reduce((n, s) => n + (s.record as { amount: number }).amount, 0), count: sources.length });
const door = () => {
  const calls: RouterArgs[] = [];
  useRouter((args) => Effect.sync(() => { calls.push(args); return { ok: true }; }));
  return calls;
};
const run = <A, E>(e: Effect.Effect<A, E, "naive/VentureFs">, f: Record<string, string>) => Effect.runPromiseExit(e.pipe(Effect.provide(MemoryFs(f))));

test("metric 8: compute writes one reading with its inputs and definition version", async () => {
  const calls = door();
  const exit = await run(computeReading(DIR, "spend-per-month", sum), files);
  assert.ok(Exit.isSuccess(exit));
  assert.equal(calls.length, 1);
  assert.equal(calls[0]!.action, "write");
  assert.match(calls[0]!.route, /^capabilities\/metric-readings\//);
  const r = calls[0]!.input as { metric: string; as_of: string; value: number; count: number; definition_version: string; inputs: { route: string; version: string }[] };
  assert.equal(r.metric, "spend-per-month");
  assert.equal(r.as_of, "2026-12-16");
  assert.equal(r.value, 1500);
  assert.equal(r.count, 2);
  assert.equal(r.definition_version, "2026-12-01");
  assert.deepEqual(r.inputs.map((i) => i.route).sort(), ["finance/spend/rent", "finance/spend/tools"]);
  assert.ok(r.inputs.every((i) => i.version.length > 0));
});
test("metric 9: a missing source fails with SourceMissing and writes nothing", async () => {
  const calls = door();
  const exit = await run(computeReading(DIR, "spend-per-month", sum), { [`${DIR}/capabilities/metrics/spend-per-month.json`]: JSON.stringify(metric) });
  assert.ok(Exit.isFailure(exit));
  assert.match(exit.cause.toString(), /SourceMissing/);
  assert.equal(calls.length, 0);
});
test("metric 10: metric-state is a registered kind, so graph coverage counts it", () => {
  assert.ok(KINDS.some((k) => k.id === "metric-state"));
});
