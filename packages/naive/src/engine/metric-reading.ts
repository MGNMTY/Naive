// Computing a metric reading (B17 section 6): code reads the metric's definition and each source record, works out the
// figure with the metric's own function, and appends one metric-reading through the door. The reading names the
// definition version it was computed under (the metric's defined_on) and each source's route and version, which is
// what lets the metric-state kind read a reading as stale once a source moves (docs/master/B17-nouns-definitions-and-metrics/models/metric/).
// A model never computes a figure: the metric names its function (metric-figure.ts), or the caller passes a pure one in.
//
// Failure: a source that is not there fails with SourceMissing, and records that give no figure with NoFigure; both
// write nothing. A door that refuses the write fails
// with Refused and changes no state (the reading is held or refused at the door, T7). Two computes at once both go
// through the door, which serializes them; readings append in order (gap 10).

import { Data, Effect, Predicate } from "effect";
import { createHash } from "node:crypto";
import { basename, dirname, join } from "node:path";
import { CannotRun, NotFound, ParseError, Refused } from "../core/effect/errors.ts";
import type { IoError, NaiveError } from "../core/effect/errors.ts";
import { VentureFs, type VentureFsShape } from "../core/effect/fs.ts";
import { NO_ROUTER, theRouter, type RouterAnswer, type RouterArgs } from "../core/effect/router-port.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { localDate, now, zoneOf } from "../platform/clock.ts";
import type { Metric } from "../records/types/metric.record.ts";
import { NoFigure, wordsOf, workOut, type Worked } from "./metric-figure.ts";
import { dayTyped, lengthOf, periodHolding, type Period } from "./metric-period.ts";

/** A source record the metric names is not there. Nothing is written. */
export class SourceMissing extends Data.TaggedError("SourceMissing")<{ metric: string; route: string; message: string }> {}

/** One source as the figure function sees it: its route, its record and the version it was read at. */
export interface SourceRecord {
  readonly route: string;
  readonly record: unknown;
  readonly version: string;
}

/** The figure and how many runs or observations it rests on. Pure arithmetic, never a model. */
export type Figure = (sources: readonly SourceRecord[]) => { readonly value: number; readonly count: number };

/** One source record the figure sees: the file's bytes, read, parsed and hashed beside its route. */
interface SourceFile { readonly route: string; readonly bytes: Buffer; readonly record: unknown; readonly version: string }

/** One field of a record, plain: record bytes are `unknown` at this boundary. */
const field = (raw: unknown, name: string): unknown => (Predicate.isObject(raw) ? raw[name] : undefined);

const versionOf = (bytes: Buffer): string => createHash("sha256").update(bytes).digest("hex");

/**
 * The files behind one source route: every record file of the folder the route names, or the one file it names.
 * Empty when neither is there, which is the caller's SourceMissing. The folder's direct children only.
 */
const recordFiles = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, route: string): Effect.fn.Return<{ path: string; isRoot: boolean }[], IoError, "kernel/Files"> {
  const full = ventureFile(dir, splitRoute(route).join("/"));
  if (yield* fs.isDirectory(full)) {
    const entries = yield* fs.listEntries(full);
    return entries.filter((e) => !e.isDirectory && e.name.endsWith(".json")).map((e) => ({ path: join(full, e.name), isRoot: false }));
  }
  if (yield* fs.exists(full)) return [{ path: full, isRoot: true }];
  return [];
});

/** A source route is a slash path; join the segments. */
const splitRoute = (route: string): readonly string[] => route.split("/").filter((part) => part !== "");

/** Reads and parses one record file, with the bytes that give it its version. */
const readRecordFile = Effect.fnUntraced(function* (fs: VentureFsShape, path: string): Effect.fn.Return<{ bytes: Buffer; record: unknown }, IoError | NotFound | ParseError, "kernel/Files"> {
  const bytes = yield* fs.readBytes(path);
  let record: unknown;
  try { record = JSON.parse(bytes.toString("utf8")); } catch (cause) { return yield* new ParseError({ path, cause }); }
  return { bytes, record };
});

/**
 * One series is worked out one way: a reading already kept under this definition version that was worked out another
 * way stops the compute, because the change of the definition was not dated (B17 section 6).
 */
const sameWay = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, metric: string, definedOn: string, now: string): Effect.fn.Return<void, NoFigure | IoError | NotFound | ParseError, "kernel/Files"> {
  for (const { path } of yield* recordFiles(fs, dir, "capabilities/metric-readings")) {
    const { record } = yield* readRecordFile(fs, path);
    const then = field(record, "worked_out");
    if (field(record, "metric") !== metric || field(record, "definition_version") !== definedOn || !Predicate.isString(then) || then === now) continue;
    return yield* new NoFigure({ metric, message: `${metric} has no figure: under its definition of ${definedOn} it was worked out as "${then}", and it now says "${now}". Make the change a new metric, or date it in defined_on` });
  }
});

/** The period the figure covers: the one that holds `on`, or today. Null for a metric that names no date. */
const covers = Effect.fnUntraced(function* (definition: Metric, definedOn: string, today: string, on: string | undefined): Effect.fn.Return<Period | null, NoFigure> {
  const no = (message: string): NoFigure => new NoFigure({ metric: definition.id, message: `${definition.id} has no figure: ${message}` });
  const dated = definition.computation?.dated_by;
  if (dated === undefined) return on === undefined ? null : yield* no("it names no date (dated_by), so it covers every record and has no period to ask for");
  const by = lengthOf(definition.frequency);
  if (by === null) return yield* no(`it names the date ${dated}, and its frequency must say the period: daily, weekly, monthly, quarterly or yearly`);
  const day = on === undefined ? today : dayTyped(on);
  if (day === null) return yield* no(`--on takes a day, such as 2026-11-30, and ${on} is not one`);
  const period = periodHolding(day, by);
  if (period.start > today) return yield* no(`the ${by} from ${period.start} has not begun`);
  if (period.end < definedOn) return yield* no(`the ${by} from ${period.start} was over before its definition took force on ${definedOn}`);
  return period;
});

/** The door as a program below the router sees it: the RouterCall's own services come from the runtime that registered it. */
type DoorCall = (args: RouterArgs) => Effect.Effect<RouterAnswer, NaiveError>;

/**
 * Reads `capabilities/metrics/<metric>.json` and each of its `sources` in `dir`, computes the figure, and writes one
 * `capabilities/metric-readings/<metric>-<as_of>-<hash of the definition and the inputs>` record through the door (actor agent, as the program of Capabilities 13.0, which owns readings) with `as_of` from
 * the clock, `definition_version` set to the metric's defined_on and `inputs` set to each source's route and version.
 * Answers the id of the reading, which is written once: the same inputs on the same day answer the one already there.
 * A metric that names a date covers the period that holds `on`, or today: the reading is of its last day so far, and
 * names its first (`period_start`).
 * The figure is the one the metric's own `computation` names; `figure` takes its place for a caller that works it out.
 */
export const computeReading = Effect.fn("metric/computeReading")(function* (
  dir: string, metric: string, figure?: Figure, on?: string,
): Effect.fn.Return<string, SourceMissing | NoFigure | Refused | CannotRun | IoError | NotFound | ParseError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const metricPath = ventureFile(dir, `capabilities/metrics/${metric}.json`);
  const metricBytes = yield* fs.readBytes(metricPath);
  let metricRaw: unknown;
  try { metricRaw = JSON.parse(metricBytes.toString("utf8")); } catch (cause) { return yield* new ParseError({ path: metricPath, cause }); }
  const definedOn = Predicate.isString(field(metricRaw, "defined_on")) ? (field(metricRaw, "defined_on") as string) : null;
  const routes = Array.isArray(field(metricRaw, "sources"))
    ? (field(metricRaw, "sources") as ReadonlyArray<unknown>).filter(Predicate.isString)
    : null;
  if (!definedOn || routes === null) {
    return yield* new ParseError({ path: metricPath, cause: `a metric record names defined_on and sources as strings; ${metric} does not` });
  }

  const files: SourceFile[] = [];
  const inputs: { route: string; version: string }[] = [];
  for (const route of routes) {
    const paths = yield* recordFiles(fs, dir, route);
    if (paths.length === 0) {
      return yield* new SourceMissing({ metric, route, message: `the source record ${route} that ${metric} computes from is not in ${dir}` });
    }
    for (const { path, isRoot } of paths) {
      const { bytes, record } = yield* readRecordFile(fs, path);
      const version = versionOf(bytes);
      const at = isRoot ? route : `${route}/${basename(path, ".json")}`;
      files.push({ route: at, bytes, record, version });
      inputs.push({ route: at, version });
    }
  }
  const read = files.map(({ route, record, version }) => ({ route, record, version }));
  // The router holds a metric to its schema when it is written, so its record is read here as one.
  const definition = metricRaw as Metric;
  const zone = zoneOf(dir), today = localDate(now(), zone);
  const period = yield* covers(definition, definedOn, today, on);
  const figureOut: Worked = figure === undefined ? yield* workOut(definition, read, period === null ? undefined : { period, zone }) : figure(read);
  const workedOut = figure === undefined && definition.computation !== undefined ? wordsOf(definition.computation, definition.frequency) : null;
  if (workedOut !== null) yield* sameWay(fs, dir, metric, definedOn, workedOut);
  const asOf = period !== null && period.end < today ? period.end : today;
  // The id names what the reading was computed from, so a later reading of the same day stands beside the first and
  // the same sources give the same reading again, which is already kept and is never written over.
  const id = `${metric}-${asOf}-${versionOf(Buffer.from(JSON.stringify([definedOn, inputs]))).slice(0, 12)}`;
  if (yield* fs.exists(ventureFile(dir, `capabilities/metric-readings/${id}.json`))) return id;
  const reading = { id, metric, as_of: asOf, ...(period === null ? {} : { period_start: period.start }), value: figureOut.value, count: figureOut.count, ...(figureOut.undated === undefined ? {} : { undated: figureOut.undated }), definition_version: definedOn, ...(workedOut === null ? {} : { worked_out: workedOut }), inputs };
  const door = theRouter() as DoorCall | null;
  if (!door) return yield* new CannotRun({ message: NO_ROUTER });
  const args: RouterArgs = { venture: `./${basename(dir)}`, workspace: dirname(dir), route: `capabilities/metric-readings/${id}`, action: "write", input: reading, actor: "agent", actor_id: "program:13.0", via: "program" };
  const answer: RouterAnswer = yield* door(args).pipe(
    // The door's failure is a refusal seen from here, whatever tag it carries at the router (T7: Refused, no state change).
    Effect.catch((error: NaiveError) => Effect.fail(new Refused({ rule: "door", message: `${error._tag}: ${error.message}` }))),
  );
  if (!answer.ok) return yield* new Refused({ rule: "door", message: answer.error ?? "the door refused the reading" });
  // A held write is answered ok, with the draft it left. The reading is not there to read, so no id is given.
  if (field(answer.result, "draft") === true) return yield* new Refused({ rule: "door", message: `the reading ${id} is held for a person, so it is not kept yet` });
  return id;
});
