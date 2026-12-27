// The durable engine (EE-161, Effect runtime plan phases 11 and 12): which workflow engine a venture's durable work
// runs on, chosen by `durable.engine` in naive.config.json.
//
//   memory    the default: no state across processes, so callers keep their plain path
//   sqlite    an Effect cluster workflow engine over <venture>/.naive/durable[-<kind>].sqlite, through node-sqlite.ts
//   postgres  the same engine over the host's SQL client, from the `sql` hook (registerHook("sql", fn) in
//             packages/naive/src/core/runtime.ts). Naive depends on no Postgres driver; the host owns the pool. Without
//             the hook, and always on a laptop, it is refused.
//
// Each kind of durable work (handoffs, signals, recipes, triggers) keeps its own SQLite file, so a write inside one
// kind's workflow that starts another kind's (a trigger after a handoff's evidence, say) never waits on the first
// one's shard locks. The workflow and cluster modules load only here, and only when a caller asks for an engine.
//
// Effect's SingleRunner is for one process, so two processes must never open one SQLite file. A kind whose runs are
// driven by several processes at once (the level 3 programs) gives each run a file of its own (`runEngine`), and the
// run's claim lets one process hold it at a time. On Postgres the runs share the host's database, so a host drives
// them from one process. Not built: Effect's runner for several processes.

import { mkdirSync, readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { type Context, Effect, Layer, ManagedRuntime, Schema } from "effect";
import type { Scope } from "effect/Scope";
import type { WorkflowEngine, WorkflowInstance } from "effect/workflow/WorkflowEngine";
import { type IoError, Refused } from "./errors.ts";
import { readJson, VentureFs } from "./fs.ts";
import { lockFile } from "../provenance.ts";
import { NodeSqlite } from "./node-sqlite.ts";
import { crashSeam } from "../crash-seam.ts";
import { hostHook, missingHook } from "../runtime.ts";
import { configFile } from "../venture-paths.ts";

/** The durable engines naive.config.json may name. */
export type DurableEngine = "memory" | "sqlite" | "postgres";

/** The engine naive.config.json's durable.engine names: memory unless it says sqlite or postgres. */
export function durableEngine(dir: string): DurableEngine {
  try {
    const e = (JSON.parse(readFileSync(configFile(dir), "utf8")) as { durable?: { engine?: unknown } }).durable?.engine;
    return e === "sqlite" || e === "postgres" ? e : "memory";
  } catch { return "memory"; }
}

/** Whether durable work is on: the engine keeps state across processes. */
export const isDurable = (dir: string) => durableEngine(dir) !== "memory";

/** The SQLite file one kind of durable work keeps: durable.sqlite for handoffs, durable-<kind>.sqlite for the rest. */
export const durableFile = (dir: string, kind = "handoffs") => join(dir, ".naive", kind === "handoffs" ? "durable.sqlite" : `durable-${kind}.sqlite`);

/** The workflow engine layer for a venture's durable work of one kind, over `file` when the engine is SQLite. */
export async function engineLayer(dir: string, kind = "handoffs", engine: DurableEngine = durableEngine(dir), file: string = durableFile(dir, kind)): Promise<Layer.Layer<WorkflowEngine>> {
  if (engine === "memory") return (await import("effect/workflow/WorkflowEngine")).layerMemory;
  const [ClusterWorkflowEngine, SingleRunner, Digest, SqlClient] = await Promise.all([
    import("effect/cluster/ClusterWorkflowEngine"), import("effect/cluster/SingleRunner"), import("effect/crypto/Digest"), import("effect/sql/SqlClient"),
  ]);
  let sql;
  if (engine === "sqlite") {
    mkdirSync(dirname(file), { recursive: true });
    sql = NodeSqlite(file);
  } else {
    const hook = hostHook("sql");
    if (!hook) throw missingHook("durable.engine postgres", "sql", "Naive ships no Postgres driver, so the host provides the client");
    sql = Layer.succeed(SqlClient.SqlClient, await hook());
  }
  // Shard locks live in the database (runnerStorage sql), so a run that died leaves no lock in memory to wait out.
  return ClusterWorkflowEngine.layer.pipe(
    Layer.provideMerge(SingleRunner.layer({ runnerStorage: "sql" })),
    Layer.provide(sql),
    Layer.provide(Digest.layerWebCrypto),
  ) as Layer.Layer<WorkflowEngine>;
}

/** Runs a workflow's effect on a runtime built from its layer, and disposes the runtime after, whatever happens. */
export async function runDurable<A, E, R>(layer: Layer.Layer<R, unknown>, effect: Effect.Effect<A, E, R>): Promise<A> {
  const runtime = ManagedRuntime.make(layer);
  try { return await runtime.runPromise(effect); } finally { await runtime.dispose(); }
}

/** One step of durable work: an async function run as a workflow activity, its JSON result stored under its name. */
export type Step = <A>(name: string, run: () => Promise<A>) => Promise<A>;

/** A step that just runs, for the memory path: callers take a Step and stay one function on both paths. */
export const plainStep: Step = (_name, run) => run();

/**
 * The step bridge: inside a workflow body, given the body's own context, runs async code as activities. A resumed
 * workflow answers a finished step from storage without running it, so code written against Step replays the same
 * way as long as everything it reads that can change comes from a step. Activity names are replay keys and must be
 * unique within one run.
 */
export async function activityStep(): Promise<(_context: Context.Context<WorkflowEngine | WorkflowInstance>) => Step> {
  const Activity = await import("effect/workflow/Activity");
  return (context) => (name, run) => Effect.runPromiseWith(context)(Activity.make({
    name, success: Schema.String,
    execute: Effect.promise(async () => { const v = await run(); crashSeam(name); return JSON.stringify(v ?? null); }),
  })).then((s) => JSON.parse(s));
}

/** Where the open run of one kind of durable work is kept. */
const runFile = (dir: string, kind: string, name: string): string => join(dir, ".naive", "durable-runs", `${kind}-${name.replace(/[^a-zA-Z0-9._-]/g, "_")}.json`);

/** The SQLite file that keeps the steps of one run, for a kind whose runs each have their own (`runEngine`). */
const storeFile = (dir: string, kind: string, name: string): string => runFile(dir, kind, name).replace(/\.json$/, ".sqlite");

/**
 * The engine of one run, over a store no other run shares: the host's Postgres when naive.config.json says so, else a
 * SQLite file beside the open run. Never the in-memory engine, which forgets a waiting run when the process ends. Take
 * the run's claim first; `closeRunEffect` deletes the file.
 */
export const runEngine = (dir: string, kind: string, name: string): Layer.Layer<WorkflowEngine> =>
  Layer.unwrap(Effect.promise(() => engineLayer(dir, kind, durableEngine(dir) === "postgres" ? "postgres" : "sqlite", storeFile(dir, kind, name))));

/** The claim on one run of one kind of durable work: a lock file beside the open run, which openRuns does not list. */
export const claimFile = (dir: string, kind: string, name: string): string => runFile(dir, kind, name).replace(/\.json$/, ".lock");

/**
 * Claims the run one name holds, for as long as the scope lasts (docs/master/B15-programs/models/workflow-run/WorkflowRun.tla,
 * Claim): a process takes it before it opens the run and lets it go once it is done with the run, recorded, waiting
 * on a person or failed. It does not wait: while another live process holds the claim it fails at once with Refused
 * (rule one-run), naming the run, so two processes never open one run. A claim whose holder died is taken, because
 * the lock file names its holder's pid and a dead holder's lock is stolen (lockFile in core/provenance.ts).
 */
export const claimRun = (dir: string, kind: string, name: string): Effect.Effect<string, IoError | Refused, "kernel/Files" | Scope> =>
  lockFile(claimFile(dir, kind, name), 0).pipe(
    Effect.mapError((e): IoError | Refused => e.op === "lock" && e.cause === "timed out waiting for the lock"
      ? new Refused({ rule: "one-run", message: `another process is running ${name} in ${dir}`, hint: `It holds ${claimFile(dir, kind, name)}. Wait for it to finish, then run it again.` })
      : e),
  );

/**
 * The open run of one kind of durable work: a run id kept in .naive/durable-runs/<kind>-<name>.json until the run
 * closes, so a process that died resumes the same workflow and a later run starts a new one. The file keeps the
 * name the run is held by as well, because the file's own name is slugged and cannot be read back, and when each
 * step of the run first began (stepBegan). The program version the run was opened under is kept there too
 * (`version`, B15 8.1), so a resume builds its payload, and so its wait tokens, from the version it started on.
 * Take the run's claim (claimRun) first, or use claimedRun, which does both. A caller that derives the id rather
 * than minting one passes it as `derived`, which is how a child run takes the id its parent run and step give it:
 * the id is then the same on every attempt, whether or not the file survived. A run started again from a step of a
 * finished one keeps which one in the same write (`rerun`), so it is never taken for an ordinary run.
 */
export const openRunEffect = Effect.fnUntraced(function* (dir: string, kind: string, name: string, derived?: string, version?: string, rerun?: unknown): Effect.fn.Return<string, IoError, "kernel/Files"> {
  const f = runFile(dir, kind, name);
  const open = (yield* readJson(f).pipe(Effect.orElseSucceed(() => null))) as { id?: unknown } | null;
  if (typeof open?.id === "string") return open.id;
  const id = derived ?? randomUUID();
  const fs = yield* VentureFs;
  yield* fs.writeText(f, JSON.stringify({ id, name, opened: new Date().toISOString(), ...(version === undefined ? {} : { version }), ...(rerun === undefined ? {} : { rerun }) }) + "\n");
  return id;
});

/** The version a run of durable work was pinned to when it was opened (B15 8.1), or null opened before pinning. */
export const openRunVersion = Effect.fnUntraced(function* (dir: string, kind: string, name: string): Effect.fn.Return<string | null, IoError, "kernel/Files"> {
  const open = (yield* readJson(runFile(dir, kind, name)).pipe(Effect.orElseSucceed(() => null))) as { version?: unknown } | null;
  return typeof open?.version === "string" ? open.version : null;
});

/** What an open run waits on: the wait's name, since when, what the run had done by then as the kind keeps it, and what it had read, as the kind keeps it. */
export type RunWait = { readonly wait: string; readonly since: string; /** The other questions the run stands at beside that one, the oldest first. */ readonly also?: readonly { readonly wait: string; readonly since: string }[]; /** The wait by which the runner has the run look again without touching a question. */ readonly look?: string; readonly lines: readonly unknown[]; /** What people said no to in it so far, for a run that is ended there (EE-644). */ readonly noes?: readonly unknown[]; readonly saw?: unknown };
/** Every question an open run stands at, each as if it were the only one, the oldest first. Pure. */
export const eachWait = ({ also = [], ...first }: RunWait): readonly RunWait[] => [first, ...also.map((x) => ({ ...first, ...x }))];
/**
 * Where an open run stands, as its file says: its id, what it waits on, and the last answer it was given, kept until the
 * run says what it waits on next. The file is the one place this is written, so any process reads it without driving
 * the run.
 */
export type RunStanding = { readonly id: string; readonly waits: RunWait | null; readonly answer: unknown; readonly again: unknown; readonly rerun: unknown };

/** Where the open run of one name stands, or null when none is open. */
export const runStanding = Effect.fnUntraced(function* (dir: string, kind: string, name: string): Effect.fn.Return<RunStanding | null, IoError, "kernel/Files"> {
  const open = (yield* readJson(runFile(dir, kind, name)).pipe(Effect.orElseSucceed(() => null))) as { id?: unknown; waits?: RunWait | null; answer?: unknown; again?: unknown; rerun?: unknown } | null;
  return typeof open?.id === "string" ? { id: open.id, waits: open.waits ?? null, answer: open.answer ?? null, again: open.again ?? null, rerun: open.rerun ?? null } : null;
});

/** Writes on the open run what it waits on, before the process that drove it says so. The answer it was given is spent. */
export const noteRunWait = Effect.fnUntraced(function* (dir: string, kind: string, name: string, waits: RunWait): Effect.fn.Return<void, IoError, "kernel/Files"> {
  yield* onOpenRun(dir, kind, name, { waits, answer: null });
});

/**
 * Writes on the open run the answer it was given, before the engine is told. The run waits on nobody from here, so a
 * second answer is refused, and a process that dies now leaves the answer for the next one to hand over.
 */
export const noteRunAnswer = Effect.fnUntraced(function* (dir: string, kind: string, name: string, answer: unknown): Effect.fn.Return<void, IoError, "kernel/Files"> {
  yield* onOpenRun(dir, kind, name, { waits: null, answer });
});

/** Writes on the open run the answer a person takes back with it, so whichever process picks the run up asks the same question. */
export const noteRunAgain = Effect.fnUntraced(function* (dir: string, kind: string, name: string, again: unknown): Effect.fn.Return<void, IoError, "kernel/Files"> {
  yield* onOpenRun(dir, kind, name, { again });
});

/** Changes some fields of an open run's file. With no open run nothing is written. */
const onOpenRun = Effect.fnUntraced(function* (dir: string, kind: string, name: string, change: Readonly<Record<string, unknown>>): Effect.fn.Return<void, IoError, "kernel/Files"> {
  const f = runFile(dir, kind, name);
  const open = (yield* readJson(f).pipe(Effect.orElseSucceed(() => null))) as Record<string, unknown> | null;
  if (open !== null) yield* (yield* VentureFs).writeText(f, JSON.stringify({ ...open, ...change }) + "\n");
});

/**
 * Closes the open run of one kind of durable work, so the next run starts afresh, and deletes the store it had to itself.
 * The engine must be shut first. The run's file goes before its store: a process that dies between the two leaves a store
 * no run reads, and never an open run that lost its steps.
 */
export const closeRunEffect = Effect.fnUntraced(function* (dir: string, kind: string, name: string): Effect.fn.Return<void, IoError, "kernel/Files"> {
  const fs = yield* VentureFs;
  yield* fs.remove(runFile(dir, kind, name));
  for (const end of ["", "-wal", "-shm"]) yield* fs.remove(storeFile(dir, kind, name) + end);
});

/**
 * One durable run driven under its claim: claims the run (claimRun), opens it, drives it with its id and closes it
 * once the drive succeeds, and lets the claim go however the drive ends. A drive that fails leaves the run open, so
 * the next process resumes it, and a held claim refuses at once with rule one-run before anything is opened. The
 * signal pull and the recipe search drive their runs through it (docs/master/B15-programs/models/workflow-run/WorkflowRun.tla,
 * ConcurrentDurableClaimed.cfg).
 */
export const claimedRun = <A, E, R>(dir: string, kind: string, name: string, drive: (run: string) => Effect.Effect<A, E, R>): Effect.Effect<A, E | IoError | Refused, R | "kernel/Files"> =>
  claimRun(dir, kind, name).pipe(
    Effect.andThen(openRunEffect(dir, kind, name)),
    Effect.flatMap(drive),
    Effect.tap(() => closeRunEffect(dir, kind, name)),
    Effect.scoped,
  );

/** One open run of one kind of durable work: its id, the name it is held by, when it was opened, and what it waits on. */
export type OpenRun = { id: string; name: string; opened?: string; waits?: RunWait };

/**
 * When a step of the open run first began, kept beside the open run: the moment given is written the first time and
 * every later call gets that one back, so a step keeps the start it had however often the run is picked up again.
 * The durable engine replays a stored activity, but the memory engine keeps nothing across a process, and a run that
 * waits for a person is picked up in a new one; a step's window has to outlive that, or the records its first attempt
 * wrote fall outside it and the step cannot be proven (EE-227). With no open run the moment given is the answer and
 * nothing is written, because the run it would belong to is already recorded.
 */
export const stepBegan = Effect.fnUntraced(function* (dir: string, kind: string, name: string, step: string, at: string): Effect.fn.Return<string, IoError, "kernel/Files"> {
  const f = runFile(dir, kind, name);
  const open = (yield* readJson(f).pipe(Effect.orElseSucceed(() => null))) as { steps?: Record<string, string> } | null;
  if (open === null) return at;
  const kept = open.steps?.[step];
  if (kept) return kept;
  const fs = yield* VentureFs;
  yield* fs.writeText(f, JSON.stringify({ ...open, steps: { ...open.steps, [step]: at } }) + "\n");
  return at;
});

/**
 * Every open run of one kind of durable work, so a run picked up again by its id is found with the name it is
 * held by (naive workflow resume). A run opened before the name was kept is listed by the file's slugged name, and
 * a file that is not a readable open run is left out rather than failing the list.
 */
export const openRuns = Effect.fnUntraced(function* (dir: string, kind: string): Effect.fn.Return<OpenRun[], never, "kernel/Files"> {
  const fs = yield* VentureFs;
  const folder = join(dir, ".naive", "durable-runs");
  const names = yield* fs.list(folder).pipe(Effect.orElseSucceed((): string[] => []));
  const out: OpenRun[] = [];
  for (const f of names.filter((n) => n.startsWith(`${kind}-`) && n.endsWith(".json"))) {
    const r = (yield* readJson(join(folder, f)).pipe(Effect.orElseSucceed(() => null))) as Partial<OpenRun> | null;
    if (r?.id) out.push({ id: r.id, name: r.name ?? f.slice(kind.length + 1, -".json".length), ...(r.opened ? { opened: r.opened } : {}), ...(r.waits ? { waits: r.waits } : {}) });
  }
  return out;
});
