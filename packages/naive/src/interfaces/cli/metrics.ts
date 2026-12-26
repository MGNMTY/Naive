// naive metrics compute <metric>: code works the metric's figure out from its source records, the way the metric's own
// `computation` names, and keeps the reading through the router (../../engine/metric-reading.ts). A metric that names a
// date covers this period so far; `--on 2026-11-30` asks for the period that holds that day.
//
// Exit 0: the reading is kept, or was already there. 1: refused, and nothing is written. 2: a usage error.
import { Effect } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { readJson } from "../../core/effect/fs.ts";
import { err, out } from "../../core/effect/print.ts";
import { runMain } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { computeReading } from "../../engine/metric-reading.ts";
import type { Metric } from "../../records/types/metric.record.ts";
import type { MetricReading } from "../../records/types/metric-reading.record.ts";
import "../../router/router.ts";

const USAGE = "usage: naive metrics compute <metric> [--on <day>] [--venture <dir>] [--json]";

/** What the command prints: the figure, how many records it rests on, and the reading that keeps it. */
export const metricsCommand = Effect.fn("cli/metrics")(function* (dir: string, args: readonly string[]) {
  const [what, id, more] = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--on");
  const at = args.indexOf("--on"), on = at < 0 ? undefined : args[at + 1] ?? "";
  if (what !== "compute" || id === undefined || more !== undefined || !/^[a-z0-9-]+$/.test(id)) return yield* new CannotRun({ message: USAGE });
  const kept = yield* computeReading(dir, id, undefined, on);
  const reading = (yield* readJson(ventureFile(dir, `capabilities/metric-readings/${kept}.json`))) as MetricReading;
  const metric = (yield* readJson(ventureFile(dir, `capabilities/metrics/${id}.json`))) as Metric;
  if (args.includes("--json")) return yield* out(JSON.stringify(reading, null, 2));
  const when = reading.period_start === undefined ? `on ${reading.as_of}` : reading.period_start === reading.as_of ? `for ${reading.as_of}` : `for ${reading.period_start} to ${reading.as_of}`;
  yield* out(`${metric.name}: ${reading.value} ${metric.unit} ${when}, from ${reading.count} ${reading.count === 1 ? "record" : "records"}`);
  if (reading.undated !== undefined && reading.undated > 0) yield* out(`left out: ${reading.undated} with no ${metric.computation?.dated_by ?? "date"}`);
  yield* out(`kept as capabilities/metric-readings/${kept}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir = ".", ...args] = process.argv.slice(2);
  await runMain(metricsCommand(dir, args).pipe(Effect.catchTags({
    NoFigure: (e) => Effect.andThen(err(e.message), Effect.sync(() => { process.exitCode = 1; })),
    SourceMissing: (e) => Effect.andThen(err(e.message), Effect.sync(() => { process.exitCode = 1; })),
  })));
}
