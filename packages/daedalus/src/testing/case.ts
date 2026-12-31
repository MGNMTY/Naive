// The build kit's testing phase (EE-359): its data and its pure rules. A check entry names a check the kit reaches
// (the existing checks are reached here, never copied, until step 8 moves them). A case is one input to one check with
// the verdict it must reach: a past pull request kept as known-good or known-bad, a model's config, or a seeded bad
// input. The canary runs every case on the branch under test but those kept for the run over every model;
// the health run runs the same ones on main on a schedule.
import { Schema } from "effect";

/** A check's id in the kit's namespace (EE-353): `daedalus:<id>`. */
export const CheckId = Schema.String.check(Schema.isPattern(/^daedalus:[a-z][a-z0-9-]*$/));
export type CheckId = typeof CheckId.Type;

/**
 * How a check is run. `command` runs `argv` in a checkout and reads its exit status (0 pass, 1 fail, anything else
 * cannot run); `{base}`, `{head}` and `{args}` in argv are the case's commits and arguments. `tlc` runs TLC on one
 * config of one model and reads which rule broke.
 */
export const Run = Schema.Union([
  Schema.TaggedStruct("command", { argv: Schema.NonEmptyArray(Schema.String) }),
  Schema.TaggedStruct("tlc", {}),
]);
export type Run = typeof Run.Type;

/** One check the kit reaches: its id, the file that holds it (so coverage is derived from the tree) and how it runs. */
export const CheckEntry = Schema.Struct({
  id: CheckId,
  file: Schema.String,
  about: Schema.String,
  run: Run,
});
export type CheckEntry = typeof CheckEntry.Type;

/**
 * One change to a file of the checkout, made before the check runs. `or` is where a replaced file is once it has moved, so
 * one release judges the tree before the move and after it. It is read only when no file is at `replace`.
 */
export const Edit = Schema.Union([
  Schema.Struct({ write: Schema.String, text: Schema.String }),
  Schema.Struct({ remove: Schema.String }),
  Schema.Struct({ replace: Schema.String, from: Schema.String, to: Schema.String, or: Schema.optional(Schema.String) }),
]);
export type Edit = typeof Edit.Type;

/** Where a case came from: a past pull request, a model's config, or a seed written to prove the check fires. */
export const Source = Schema.Union([
  Schema.TaggedStruct("pr", { number: Schema.Number }),
  Schema.TaggedStruct("model", { model: Schema.String, cfg: Schema.String }),
  Schema.TaggedStruct("seed", {}),
]);
export type Source = typeof Source.Type;

const common = {
  id: Schema.String.check(Schema.isPattern(/^[a-z0-9][a-z0-9-]*$/)),
  check: CheckId,
  source: Source,
  about: Schema.String,
  /** Committed first, as the case's base: what main held. */
  base: Schema.optional(Schema.Array(Edit)),
  /** Committed on top of the base, as the change the check reads. */
  edits: Schema.optional(Schema.Array(Edit)),
  /**
   * Appended to the check's argv: `{args}` for a command. For TLC the model folder and the config, then the module when the
   * config's name does not say which of the folder's modules it checks.
   */
  args: Schema.optional(Schema.Array(Schema.String)),
  /** Set on a case that only the run over every model checks (EE-762). The canary, which every change to the kit waits for, leaves it out. */
  kept_for: Schema.optional(Schema.Literal("every-model")),
};

/**
 * A known-good case must pass. A known-bad case must fail and print `says`: a check that exits non-zero for another
 * reason (a crash, a missing module) did not fire (HealthRun.tla, crashcounts.cfg).
 */
export const Case = Schema.Union([
  Schema.Struct({ ...common, expect: Schema.Literal("pass") }),
  Schema.Struct({ ...common, expect: Schema.Literal("fail"), says: Schema.String.check(Schema.isMinLength(1)) }),
]);
export type Case = typeof Case.Type;

/** What a run of one case printed and how it exited, read into a verdict. `why` says what ended a check that could not run. */
export type Observed = { readonly verdict: "pass" | "fail" | "cannot-run"; readonly text: string; readonly why?: string };

/**
 * How a case came out. `ok` is the verdict it must reach; `silent` a known-bad case that passed; `false-alarm` a
 * known-good case that failed; `wrong-finding` a known-bad case that failed without saying what it must; `cannot-run`
 * a check that could not run.
 */
export type Outcome = "ok" | "silent" | "false-alarm" | "wrong-finding" | "cannot-run";

/** Judges one observed run against its case. Pure. */
export function judge(c: Case, seen: Observed): Outcome {
  if (seen.verdict === "cannot-run") return "cannot-run";
  if (c.expect === "pass") return seen.verdict === "pass" ? "ok" : "false-alarm";
  if (seen.verdict === "pass") return "silent";
  return seen.text.includes(c.says) ? "ok" : "wrong-finding";
}

/** One result as the canary prints it. What ended a check that could not run comes before what it printed, so a long print never cuts it off. Pure. */
export function lineOf(r: { readonly case: Case; readonly observed: Observed; readonly outcome: Outcome }): string {
  const about = `${r.case.id} (${r.case.check}, expects ${r.case.expect})`;
  if (r.outcome === "ok") return `pass  ${about}: ok`;
  const why = r.observed.why === undefined ? "" : `, ${r.observed.why}`;
  return `FAIL  ${about}: ${r.outcome}${why}. It printed: ${r.observed.text.split("\n").slice(-3).join(" | ").slice(0, 400)}`;
}

/** What ended a process that gave no verdict: the signal, or the exit code. Pure. */
const endedBy = (status: number | null, stopped: string | undefined): string =>
  stopped !== undefined ? `${stopped} ended it` : status === null ? "it ended with no exit code and no signal" : `it ended with exit code ${status}`;

/**
 * The machine's memory from the text of Linux's /proc/meminfo and /proc/vmstat: what is free now, and how many processes
 * the kernel has ended for want of memory since the machine started, which is above 0 only when memory really ran out.
 * Undefined where there are no such files. Pure.
 */
export function memoryNow(meminfo: string, vmstat: string): string | undefined {
  const mb = (name: string): number | undefined => { const kb = new RegExp(`^${name}:\\s+(\\d+) kB$`, "m").exec(meminfo)?.[1]; return kb === undefined ? undefined : Math.round(Number(kb) / 1024); };
  const free = mb("MemAvailable");
  const all = mb("MemTotal");
  if (free === undefined || all === undefined) return undefined;
  const ended = /^oom_kill (\d+)$/m.exec(vmstat)?.[1];
  return `${free} of ${all} MB of memory free after it${ended === undefined ? "" : `, ${ended} ended by the kernel for want of memory since the machine started`}`;
}

/** Reads a command's exit status: 0 pass, 1 fail, anything else (a signal, 2 for cannot run) cannot run and says why. Pure. */
export function readExit(status: number | null, text: string, stopped?: string): Observed {
  return status === 0 ? { verdict: "pass", text } : status === 1 ? { verdict: "fail", text } : { verdict: "cannot-run", text, why: endedBy(status, stopped) };
}

/**
 * Java's arguments for one run of TLC, pure. TLC unpacks its standard modules (Naturals.tla) into Java's temporary folder
 * under fixed names, so that folder is the run's own: two runs that share one can read a file the other is still writing.
 */
export function tlcArgs(jar: string, meta: string, cfg: string, module: string): string[] {
  return ["-XX:+UseParallelGC", `-Djava.io.tmpdir=${meta}`, "-cp", jar, "tlc2.TLC", "-workers", "1", "-metadir", meta, "-config", cfg, module];
}

/**
 * Reads TLC's output: no error is a pass, a broken invariant, property or deadlock a fail naming it. TLC names a broken
 * action property, one of the form `[][A]_vars`, with a small p ("Action property PastKept is violated"). Pure.
 */
export function readTlc(status: number | null, stdout: string, stopped?: string): Observed {
  if (status === 0) return { verdict: "pass", text: "holds" };
  const rule = /Error: Deadlock reached/.test(stdout) ? "deadlock"
    : /(?:Invariant|[Pp]roperty) (\w+) is violated/.exec(stdout)?.[1] ?? (/Temporal properties were violated/.test(stdout) ? "a temporal property" : undefined);
  return rule !== undefined && status !== null && status >= 10 && status <= 14
    ? { verdict: "fail", text: `breaks ${rule}` }
    : { verdict: "cannot-run", text: stdout.trim().split("\n").slice(-5).join(" | "), why: endedBy(status, stopped) };
}

/** The argv a case runs: placeholders filled, the case's args spliced in at `{args}` or appended. Pure. */
export function argvOf(argv: readonly string[], c: Case, commits: { base: string; head: string }): string[] {
  const args = c.args ?? [];
  const filled = argv.flatMap((a) => (a === "{args}" ? args : [a.replaceAll("{base}", commits.base).replaceAll("{head}", commits.head)]));
  return argv.includes("{args}") ? filled : [...filled, ...args];
}
