// Neutral shared process primitive for Effect services (EE-125, EE-511).
// Both packages/naive and packages/daedalus import Process, ProcessFake, runProcess, and NodeProcessLive
// from here so they share one Context.Service tag without packages/daedalus importing packages/naive.
import { Context, Effect, Layer, Stream } from "effect";
import type { PlatformError } from "effect/PlatformError";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import * as NodeChildProcessSpawner from "@effect/platform-node-shared/NodeChildProcessSpawner";
import * as NodeFileSystem from "@effect/platform-node-shared/NodeFileSystem";
import * as NodePath from "@effect/platform-node-shared/NodePath";
import { CannotRun, Refused } from "./errors.ts";

/** How one of a child's standard streams is wired: a pipe read by the caller, the parent's own, or nothing. */
export type Stdio = "pipe" | "inherit" | "ignore";

/** One process to run. */
export type ProcessRun = {
  /** What the run is for, named in a hosted refusal and in a CannotRun. */
  readonly feature: string;
  /** The program, or the whole script when `shell` is set. */
  readonly command: string;
  readonly args?: readonly string[];
  readonly cwd?: string;
  /** Variables for the child. They are added to this process's own unless `replaceEnv` is true. */
  readonly env?: Readonly<Record<string, string | undefined>>;
  /** True to give the child only `env`, so it does not inherit this process's environment. */
  readonly replaceEnv?: boolean;
  /** Text written to the child's standard input, which is then closed. */
  readonly input?: string;
  /** The child's standard input when no `input` is given. Defaults to "ignore", so a child that reads it sees the end. */
  readonly stdin?: Stdio;
  /** Defaults to "pipe", so the result carries what the child printed. "inherit" sends it to this process's own. */
  readonly stdout?: Stdio;
  readonly stderr?: Stdio;
  /** Run the command as a script in a shell: true for the platform's own, or the path of one. No `args` with it. */
  readonly shell?: boolean | string;
};

/**
 * What a run came to. `status` is null when a signal killed the child, as spawnSync reports it, and `stopped` then names
 * the signal, or says in the spawner's words why the exit was never seen. A child that ended by itself has no `stopped`.
 */
export type ProcessResult = { readonly status: number | null; readonly stopped?: string; readonly stdout: string; readonly stderr: string };

export type ProcessShape = {
  readonly run: (spec: ProcessRun) => Effect.Effect<ProcessResult, CannotRun | Refused>;
};

/** The shared process service. Yield it inside Effect.gen: `const p = yield* Process`. */
export const Process = Context.Service<"kernel/Process", ProcessShape>("kernel/Process");

/** The refusal a hosted run gets: hosted mode runs no outside process, and host hooks are per feature. */
export const hostedRefusal = (feature: string): Refused =>
  new Refused({
    rule: "hosted",
    message: `${feature} is refused in hosted mode (NAIVE_RUNTIME=hosted): it would start a process outside the tenant`,
    hint: "the host registers a hook for each thing it does provide (registerHook in packages/naive/src/core/runtime.ts)",
  });

const text = new TextEncoder();

/** The ChildProcess command one spec describes. Built inside the Effect, because `make` throws on bad shell text. */
const commandOf = (spec: ProcessRun): Effect.Effect<ChildProcess.Command, CannotRun> =>
  Effect.try({
    try: () => ChildProcess.make(spec.command, [...(spec.args ?? [])], {
      ...(spec.cwd === undefined ? {} : { cwd: spec.cwd }),
      ...(spec.env === undefined ? {} : { env: { ...spec.env }, extendEnv: spec.replaceEnv !== true }),
      ...(spec.shell === undefined ? {} : { shell: spec.shell }),
      stdin: spec.input === undefined ? spec.stdin ?? "ignore" : Stream.make(text.encode(spec.input)),
      stdout: spec.stdout ?? "pipe",
      stderr: spec.stderr ?? "pipe",
    }),
    catch: (cause) => new CannotRun({ message: `${spec.feature}: ${spec.command} is not a command that can be run${cause instanceof Error ? `: ${cause.message}` : ""}`, cause }),
  });

const cannotStart = (spec: ProcessRun) => (e: PlatformError): CannotRun =>
  new CannotRun({ message: `${spec.feature}: ${spec.command} did not start: ${e.reason.message}`, cause: e });

/** Runs one process on Node's spawner and reads it the way spawnSync did. */
export const spawnedRun = Effect.fnUntraced(function* (spec: ProcessRun) {
  const command = yield* commandOf(spec);
  return yield* Effect.scoped(Effect.gen(function* () {
    const handle = yield* Effect.mapError(command, cannotStart(spec));
    const [ended, stdout, stderr] = yield* Effect.all([
      Effect.match(handle.exitStatus, {
        onSuccess: (s): Pick<ProcessResult, "status" | "stopped"> => s._tag === "Exited" ? { status: s.code } : { status: null, stopped: s.signal },
        onFailure: (e): Pick<ProcessResult, "status" | "stopped"> => ({ status: null, stopped: e.reason.message }),
      }),
      Effect.orElseSucceed(Stream.mkString(Stream.decodeText(handle.stdout)), () => ""),
      Effect.orElseSucceed(Stream.mkString(Stream.decodeText(handle.stderr)), () => ""),
    ], { concurrency: "unbounded" });
    return { ...ended, stdout, stderr };
  }));
});

/** Node's spawner, with the file system and path services it reads a working directory through. */
export const NodeSpawner = Layer.provide(NodeChildProcessSpawner.layer, Layer.merge(NodeFileSystem.layer, NodePath.layer));

/** Neutral local Node process layer with no Naive HostRuntime dependency (EE-511). */
export const NodeProcessLive: Layer.Layer<"kernel/Process"> = Layer.effect(
  Process,
  Effect.gen(function* () {
    const spawner = yield* Effect.provide(Effect.context<ChildProcessSpawner.ChildProcessSpawner>(), NodeSpawner);
    return {
      run: Effect.fnUntraced(function* (spec: ProcessRun) {
        return yield* Effect.provide(spawnedRun(spec), spawner);
      }),
    };
  }),
);

/** What a stand-in answers with: a result, or the message of the CannotRun a process that did not start gives. */
export type Scripted = ProcessResult | { readonly cannotRun: string };
/** A stand-in's script: what each run answers. The default is an exit 0 that printed nothing. */
export type ProcessScript = (spec: ProcessRun) => Scripted;

const ok: Scripted = { status: 0, stdout: "", stderr: "" };

/** A process service that starts nothing: it records every run in `calls` and answers from `script`. */
export const fakeProcess = (script: ProcessScript = () => ok): ProcessShape & { calls: ProcessRun[] } => {
  const calls: ProcessRun[] = [];
  return {
    calls,
    run: (spec) => Effect.suspend(() => {
      calls.push(spec);
      const said = script(spec);
      return "cannotRun" in said
        ? Effect.fail(new CannotRun({ message: `${spec.feature}: ${spec.command} did not start: ${said.cannotRun}` }))
        : Effect.succeed(said);
    }),
  };
};

/** The stand-in as a layer. A test that reads what was asked builds `fakeProcess` itself and provides it. */
export const ProcessFake = (script?: ProcessScript): Layer.Layer<"kernel/Process"> => Layer.succeed(Process, fakeProcess(script));

/** Runs one process through whichever Process is provided. */
export const runProcess = Effect.fnUntraced(function* (spec: ProcessRun): Effect.fn.Return<ProcessResult, CannotRun | Refused, "kernel/Process"> {
  return yield* (yield* Process).run(spec);
});
