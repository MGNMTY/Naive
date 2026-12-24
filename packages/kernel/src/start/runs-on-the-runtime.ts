// Whether an application runs on the kernel, for the application's own test to ask. Three checks, each of which a way of
// not running on it fails:
//
//   it reaches nothing else   its files name effect and the kernel alone, so there is no other way to the world
//   it all comes back         its day is lived, everything but the timeline and the keys is deleted, and a new process
//                             started on those two shows what the first one showed
//   nothing moves while off   the runtime is stopped and the same day is lived again: no file of the host changes, and
//                             nothing it shows
//
//   await Effect.runPromise(runsOnTheRuntime({ app: new URL("./app.ts", import.meta.url), day: new URL("./day.ts", import.meta.url) }));
//
// The day runs in a process of its own (one-day.ts), because what a program keeps in a variable is only gone once its
// process is. What the checks see is what the day does and shows: something it does not do is not checked.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { Data, Effect, type Layer } from "effect";
import type { Known } from "../local/local.ts";
import { CannotRun } from "../ports/errors.ts";
import { nodeFs } from "../ports/fs.ts";
import { NodeProcessLive, runProcess } from "../ports/process.ts";
import { pastTheKernel } from "./only-the-kernel.ts";
import type { App, Does, Needs, Running } from "./start.ts";

/** An application as it is used on one day. A module gives it as its default export. */
export interface Day<D extends Does<unknown> = never> {
  readonly app: App<D>;
  readonly signers: readonly Known[];
  /** The world outside, made up. */
  readonly services: Layer.Layer<Needs<D>>;
  /** When it begins. The clock stands still but for what the day moves it (effect's `TestClock`). */
  readonly from?: string;
  /** Uses the application as its callers do, by the functions they call. */
  readonly live: (m: Running) => Effect.Effect<unknown, unknown>;
  /** What it shows its users by any way but the model and its pages. Nodes and pages are read without asking. */
  readonly shows?: (m: Running) => Effect.Effect<unknown, unknown>;
}
export const aDay = <D extends Does<unknown> = never>(it: Day<D>): Day<D> => it;
export interface Where { /** The file that hands the application over. */ readonly app: URL; /** The file whose default export is its day. */ readonly day: URL }

/** What each check found, in words. All three are empty for an application that runs on the kernel. */
export interface Found { readonly reachesPast: readonly string[]; readonly lost: readonly string[]; readonly moved: readonly string[] }
/** The application does not run on the kernel, or not all of it does. */
export class NotOnTheRuntime extends Data.TaggedError("NotOnTheRuntime")<Found & { readonly message: string }> {}

/** What one process saw: everything shown, by its name, when the day's clock ended, and what moved once the runtime was off. */
export interface Lived { readonly shown: Readonly<Record<string, unknown>>; readonly clock: number; readonly moved: readonly string[] }

const KERNEL = fileURLToPath(new URL("../index.ts", import.meta.url)), ONE_DAY = fileURLToPath(new URL("./one-day.ts", import.meta.url));
/** The first check, on a file and all it imports. */
export const reachesPast = (app: URL): readonly string[] => pastTheKernel(fileURLToPath(app), KERNEL, (path) => { try { return readFileSync(path, "utf8"); } catch { return null; } });

const inProcess = Effect.fnUntraced(function* (at: Where, home: string, clock: string) {
  const out = join(home, "lived.json"), ran = yield* runProcess({ feature: "a day of an application", command: process.execPath, args: [ONE_DAY, at.app.href, at.day.href, home, out, clock] });
  if (ran.status !== 0) return yield* new CannotRun({ message: `its day could not be lived: ${ran.stderr.trim() || ran.stdout.trim() || `the process ended with ${ran.status}`}` });
  return JSON.parse(yield* nodeFs.readText(out)) as Lived;
});
/** Both of the other checks, over one day. */
export const livesOnTheTimeline = Effect.fnUntraced(function* (at: Where) {
  const home = yield* Effect.acquireRelease(nodeFs.makeTempDirectory("one-day-"), (dir) => Effect.ignore(nodeFs.remove(dir))), dir = join(home, "model");
  const first = yield* inProcess(at, home, "");
  for (const name of yield* nodeFs.list(dir)) if (name !== "lines") yield* nodeFs.remove(join(dir, name));
  const { shown } = yield* inProcess(at, home, String(first.clock));
  const lost = [...new Set([...Object.keys(first.shown), ...Object.keys(shown)])].filter((name) => !isDeepStrictEqual(first.shown[name], shown[name]))
    .map((name) => `${name} was ${JSON.stringify(first.shown[name])} and came back as ${JSON.stringify(shown[name])}`);
  return { lost, moved: first.moved };
}, Effect.scoped, Effect.provide(NodeProcessLive));

export const found = Effect.fnUntraced(function* (at: Where) { return { reachesPast: reachesPast(at.app), ...(yield* livesOnTheTimeline(at)) } satisfies Found; });
/** Fails, and says why, unless this application runs on the kernel. */
export const runsOnTheRuntime = Effect.fnUntraced(function* (at: Where) {
  const f = yield* found(at), all = [...f.reachesPast, ...f.lost, ...f.moved];
  if (all.length) return yield* new NotOnTheRuntime({ ...f, message: all.join("\n") });
});
