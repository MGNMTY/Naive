// naive metrics compute <metric>: code works the metric's figure out from its source records, the way the metric's own
// `computation` names, and keeps the reading through the router (../../engine/metric-reading.ts).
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

const USAGE = "usage: naive metrics compute <metric> [--venture <dir>] [--json]";

/** What the command prints: the figure, how many records it rests on, and the reading that keeps it. */
export const metricsCommand = Effect.fn("cli/metrics")(function* (dir: string, args: readonly string[]) {
  const [what, id, more] = args.filter((a) => !a.startsWith("--"));
  if (what !== "compute" || id === undefined || more !== undefined || !/^[a-z0-9-]+$/.test(id)) return yield* new CannotRun({ message: USAGE });
  const kept = yield* computeReading(dir, id);
  const reading = (yield* readJson(ventureFile(dir, `capabilities/metric-readings/${kept}.json`))) as MetricReading;
  const metric = (yield* readJson(ventureFile(dir, `capabilities/metrics/${id}.json`))) as Metric;
  if (args.includes("--json")) return yield* out(JSON.stringify(reading, null, 2));
  yield* out(`${metric.name}: ${reading.value} ${metric.unit} on ${reading.as_of}, from ${reading.count} ${reading.count === 1 ? "record" : "records"}`);
  yield* out(`kept as capabilities/metric-readings/${kept}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir = ".", ...args] = process.argv.slice(2);
  await runMain(metricsCommand(dir, args).pipe(Effect.catchTags({
    NoFigure: (e) => Effect.andThen(err(e.message), Effect.sync(() => { process.exitCode = 1; })),
    SourceMissing: (e) => Effect.andThen(err(e.message), Effect.sync(() => { process.exitCode = 1; })),
  })));
}
