// Runs the corpus (EE-359): the canary on the branch under test, the health run on main. A case with edits runs in its
// own git worktree under .git/daedalus/<case>, so the checkout under test is never written; node does not strip types
// under node_modules, so the worktrees cannot live inside node_modules. Instead, each worktree receives a verified
// symlink to the checkout's node_modules right before observe() and removes only the symlink before git worktree remove,
// so isolated execution works even when root is itself a git worktree or a pinned release checkout (EE-371).
// Files through Files, processes through Process (EE-125).
import { Effect, Schema, Semaphore } from "effect";
import { lstat, stat, symlink, unlink } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { argvOf, Case, CheckEntry, judge, memoryNow, readExit, readTlc, tlcArgs, type Edit, type Observed, type Outcome } from "./case.ts";
import { Baseline, type Tree } from "./coverage.ts";

/** The corpus beside this folder: the check registry, the cases (each file an array) and the baseline. */
export const CORPUS = "packages/daedalus/corpus";

export type Corpus = { readonly entries: readonly CheckEntry[]; readonly cases: readonly Case[]; readonly baseline: Baseline };

/** One case's result. */
export type Result = { readonly case: Case; readonly observed: Observed; readonly outcome: Outcome };

const cannot = (what: string) => (e: { readonly message: string }) => new CannotRun({ message: `${what}: ${e.message}` });

const isExistingDir = (dir: string): Effect.Effect<boolean> =>
  Effect.tryPromise({
    try: () => stat(dir).then((s) => s.isDirectory()),
    catch: () => false,
  }).pipe(Effect.catch(() => Effect.succeed(false)));

/** Finds the nearest node_modules directory starting at root and walking up parent directories. */
export const resolveNodeModulesSource = Effect.fn("daedalus.resolveNodeModulesSource")(function* (
  root: string,
): Effect.fn.Return<string | null> {
  let current = resolve(root);
  while (true) {
    const candidate = join(current, "node_modules");
    if (yield* isExistingDir(candidate)) return candidate;
    const parent = dirname(current);
    if (parent === current) return null;
    current = parent;
  }
});

/** Verifies that worktreeDir/node_modules exists and resolves to an existing directory (not a dangling symlink). */
export const verifyNodeModulesLink = Effect.fn("daedalus.verifyNodeModulesLink")(function* (
  worktreeDir: string,
): Effect.fn.Return<void, CannotRun> {
  const target = join(worktreeDir, "node_modules");
  const valid = yield* isExistingDir(target);
  if (!valid) {
    return yield* new CannotRun({
      message: `worktree node_modules link at ${target} is missing or broken`,
    });
  }
});

/**
 * Ensures worktreeDir/node_modules points to sourceNodeModules via a verified symlink.
 * Returns true when this call created the symlink, false when a valid node_modules already existed.
 */
export const linkWorktreeNodeModules = Effect.fn("daedalus.linkWorktreeNodeModules")(function* (
  worktreeDir: string,
  sourceNodeModules: string,
): Effect.fn.Return<boolean, CannotRun> {
  if (!(yield* isExistingDir(sourceNodeModules))) {
    return yield* new CannotRun({
      message: `node_modules source does not exist or is not a directory: ${sourceNodeModules}`,
    });
  }
  const target = join(worktreeDir, "node_modules");
  const existing = yield* Effect.tryPromise({
    try: () => lstat(target).then((s) => ({ isSymlink: s.isSymbolicLink(), isDir: s.isDirectory() })),
    catch: () => null,
  }).pipe(Effect.catch(() => Effect.succeed(null)));

  if (existing !== null) {
    yield* verifyNodeModulesLink(worktreeDir);
    return false;
  }

  yield* Effect.tryPromise({
    try: () => symlink(sourceNodeModules, target, "dir"),
    catch: (e) => new CannotRun({ message: `cannot symlink node_modules into ${worktreeDir}: ${String(e)}` }),
  });
  yield* verifyNodeModulesLink(worktreeDir);
  return true;
});

/** Removes worktreeDir/node_modules only when it is a symlink, never touching the real node_modules directory. */
export const unlinkWorktreeNodeModules = Effect.fn("daedalus.unlinkWorktreeNodeModules")(function* (
  worktreeDir: string,
): Effect.fn.Return<void> {
  const target = join(worktreeDir, "node_modules");
  yield* Effect.tryPromise(() => lstat(target)).pipe(
    Effect.flatMap((info) => info.isSymbolicLink() ? Effect.tryPromise(() => unlink(target)) : Effect.void),
    Effect.ignore,
  );
});

const readJson = Effect.fnUntraced(function* <A>(path: string, schema: Schema.Codec<A, unknown>): Effect.fn.Return<A, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const text = yield* fs.readText(path).pipe(Effect.mapError(cannot(`cannot read ${path}`)));
  const raw = yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: () => new CannotRun({ message: `${path} is not JSON` }) });
  return yield* Schema.decodeUnknownEffect(schema)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${path} does not decode: ${String(e)}` })));
});

/** Reads and decodes the corpus of the kit in the checkout at `kit`. */
export const loadCorpus = Effect.fn("daedalus.loadCorpus")(function* (kit: string): Effect.fn.Return<Corpus, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const dir = join(kit, CORPUS);
  const entries = yield* readJson(join(dir, "checks.json"), Schema.Array(CheckEntry));
  const files = (yield* fs.list(join(dir, "cases")).pipe(Effect.mapError(cannot("cannot list the cases")))).filter((f) => f.endsWith(".json")).sort();
  const cases: Case[] = [];
  for (const f of files) cases.push(...(yield* readJson(join(dir, "cases", f), Schema.Array(Case))));
  const baseline = yield* readJson(join(dir, "baseline.json"), Baseline);
  return { entries, cases, baseline };
});

/**
 * The corpus that coverage is held to: the one of the checkout under test when it has one, else the kit's own. A
 * released kit runs its own cases, but which checks and models exist is a fact about the tree, and the lines that
 * cover them (a check entry, a baseline line) arrive in the same change as the check: read from the kit, a change
 * that adds or removes a check could never pass, since the release knows neither the check nor its entry. A consumer
 * with no corpus of its own is held to the kit's.
 */
export const coverageCorpus = Effect.fn("daedalus.coverageCorpus")(function* (root: string, kit: Corpus): Effect.fn.Return<Corpus, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  return (yield* fs.exists(join(root, CORPUS, "checks.json"))) ? yield* loadCorpus(root) : kit;
});

/** The check files (`check-*.ts` under the build kit's checks/, the product's checks/ and platform/) and each model's
 *  configs in the checkout at `root`. */
export const readTree = Effect.fn("daedalus.readTree")(function* (root: string): Effect.fn.Return<Tree, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  const list = (dir: string) => fs.list(join(root, dir)).pipe(Effect.mapError(cannot(`cannot list ${dir}`)));
  const checkFiles: string[] = [];
  for (const dir of ["packages/daedalus/src/checks", "packages/naive/src/checks", "packages/naive/src/platform"]) {
    for (const f of yield* list(dir)) if (/^check-.*\.ts$/.test(f) && !f.endsWith("-test.ts")) checkFiles.push(`${dir}/${f}`);
  }
  // A model is a folder under the `models/` folder of a view of docs/master, so the tree says which view it belongs
  // to and a model moved from one view to another needs no change here (EE-361).
  const master = "docs/master";
  const models = new Map<string, string[]>();
  for (const view of yield* fs.listEntries(join(root, master)).pipe(Effect.mapError(cannot(`cannot list ${master}`)))) {
    const dir = `${master}/${view.name}/models`;
    if (!view.isDirectory || !(yield* fs.exists(join(root, dir)))) continue;
    for (const e of yield* fs.listEntries(join(root, dir)).pipe(Effect.mapError(cannot(`cannot list ${dir}`)))) {
      if (e.isDirectory) models.set(e.name, (yield* list(`${dir}/${e.name}`)).filter((f) => f.endsWith(".cfg")).sort());
    }
  }
  return { checkFiles: checkFiles.sort(), models };
});

/** Applies one edit to the checkout at `dir`. A replace whose text is not in the file cannot run, never a silent no-op. */
export const applyEdit = Effect.fn("daedalus.applyEdit")(function* (dir: string, edit: Edit): Effect.fn.Return<void, CannotRun, "kernel/Files"> {
  const fs = yield* Files;
  if ("write" in edit) {
    yield* fs.makeDirectory(dirname(join(dir, edit.write))).pipe(Effect.mapError(cannot(`cannot write ${edit.write}`)));
    return yield* fs.writeText(join(dir, edit.write), edit.text).pipe(Effect.mapError(cannot(`cannot write ${edit.write}`)));
  }
  if ("remove" in edit) return yield* fs.remove(join(dir, edit.remove)).pipe(Effect.mapError(cannot(`cannot remove ${edit.remove}`)));
  const there = yield* fs.exists(join(dir, edit.replace)).pipe(Effect.mapError(cannot(`cannot read ${edit.replace}`)));
  const at = there || edit.or === undefined ? edit.replace : edit.or;
  const path = join(dir, at);
  const text = yield* fs.readText(path).pipe(Effect.mapError(cannot(`cannot read ${at === edit.replace ? at : `${edit.replace} or ${at}`}`)));
  if (!text.includes(edit.from)) return yield* new CannotRun({ message: `${at} does not hold ${JSON.stringify(edit.from)}` });
  yield* fs.writeText(path, text.replace(edit.from, edit.to)).pipe(Effect.mapError(cannot(`cannot write ${at}`)));
});
/** Runs git without its automatic housekeeping: since git 2.54 a commit starts it in the background, and it removes a
 * worktree another case is halfway through adding. */
const git = Effect.fnUntraced(function* (cwd: string, args: readonly string[]): Effect.fn.Return<string, CannotRun, "kernel/Process"> {
  const r = yield* runProcess({ feature: "daedalus-canary", command: "git", args: ["-c", "user.name=daedalus", "-c", "user.email=daedalus@invalid", "-c", "maintenance.auto=false", ...args], cwd })
    .pipe(Effect.mapError((e) => new CannotRun({ message: e.message })));
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}${r.stopped === undefined ? "" : ` (${r.stopped} ended it)`}` });
  return r.stdout.trim();
});

/** Commits every change in the worktree, or nothing when there is none, and returns HEAD. */
const commitAll = Effect.fnUntraced(function* (dir: string, edits: readonly Edit[], message: string) {
  for (const e of edits) yield* applyEdit(dir, e);
  if (edits.length > 0) {
    yield* git(dir, ["add", "-A"]);
    yield* git(dir, ["commit", "-q", "--no-verify", "--allow-empty", "-m", message]);
  }
  return yield* git(dir, ["rev-parse", "HEAD"]);
});

/** The pinned TLC runner of the checkout under test. It is that checkout's own script, so a released kit runs each
 * repository's pinned jar, and the kit's build never bundles a script of the repository. */
// The two exports read here, typed by hand: a type import of the script would be an import edge from this package to
// scripts/, and scripts/ already imports the units this package imports (a cycle, packages/daedalus/scripts/dependency-rules.ts).
interface Tla {
  readonly moduleFor: (files: readonly string[], cfg: string) => string | undefined;
  /** Needs no service: the checkout may name its services by other keys than this kit. */
  readonly tlaJar: () => Effect.Effect<string, { readonly message: string }>;
}
const tlaOf = (root: string) =>
  Effect.tryPromise({
    try: (): Promise<Tla> => import(pathToFileURL(join(root, "packages/daedalus/scripts/tla.ts")).href),
    catch: (e) => new CannotRun({ message: `cannot load ${root}/packages/daedalus/scripts/tla.ts: ${String(e)}` }),
  });

/** Runs TLC on one config of one model, as written, and reads which rule broke. The jar is asked for one run at a time,
 * because the first ask on a machine downloads it. */
const tlc = Effect.fnUntraced(function* (root: string, folder: string, cfg: string, named: string | undefined, shared: Semaphore.Semaphore): Effect.fn.Return<Observed, CannotRun, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files;
  const { moduleFor, tlaJar } = yield* tlaOf(root);
  const module = named ?? moduleFor(yield* fs.list(folder).pipe(Effect.mapError(cannot(`cannot list ${folder}`))), cfg);
  if (module === undefined) return yield* new CannotRun({ message: `no one .tla module in ${folder} for ${cfg}` });
  const jar = yield* shared.withPermit(tlaJar()).pipe(Effect.mapError((e) => new CannotRun({ message: e.message })));
  const meta = yield* fs.makeTempDirectory("daedalus-tlc-").pipe(Effect.mapError(cannot("cannot make a TLC folder")));
  const r = yield* runProcess({
    feature: "daedalus-canary", command: process.env["JAVA"] ?? "java", cwd: folder,
    args: tlcArgs(jar, meta, cfg, module),
  }).pipe(Effect.mapError((e) => new CannotRun({ message: e.message })), Effect.ensuring(Effect.ignore(fs.remove(meta))));
  return readTlc(r.status, r.stdout, r.stopped);
});

/** Runs one case in the checkout at `dir`, at the given commits. */
const observe = Effect.fnUntraced(function* (dir: string, entry: CheckEntry, c: Case, commits: { base: string; head: string }, shared: Semaphore.Semaphore) {
  if (entry.run._tag === "tlc") {
    const [model, cfg, module] = c.args ?? [];
    if (model === undefined || cfg === undefined) return yield* new CannotRun({ message: `${c.id}: a TLC case's args are the model folder and the config` });
    return yield* tlc(dir, join(dir, model), cfg, module, shared);
  }
  const [command, ...args] = argvOf(entry.run.argv, c, commits);
  if (command === undefined) return yield* new CannotRun({ message: `${entry.id} has no command` });
  const r = yield* runProcess({ feature: "daedalus-canary", command, args, cwd: dir }).pipe(Effect.mapError((e) => new CannotRun({ message: e.message })));
  return readExit(r.status, `${r.stdout}\n${r.stderr}`.trim(), r.stopped);
});

/** Adds the machine's memory to why a check could not run, read at once, before other cases change it. */
const withMemory = Effect.fnUntraced(function* (seen: Observed): Effect.fn.Return<Observed, never, "kernel/Files"> {
  if (seen.why === undefined) return seen;
  const fs = yield* Files;
  const read = (path: string) => Effect.orElseSucceed(fs.readText(path), () => "");
  const memory = memoryNow(yield* read("/proc/meminfo"), yield* read("/proc/vmstat"));
  return memory === undefined ? seen : { ...seen, why: `${seen.why}, ${memory}` };
});

/**
 * Runs one case against the checkout at `root` and judges it. A check that cannot run is an outcome, never a failure of
 * the run. `shared` holds what cases running at once take in turn: git's list of worktrees and the jar's download.
 */
export const runCase = Effect.fn("daedalus.runCase")(function* (root: string, entry: CheckEntry, c: Case, shared: Semaphore.Semaphore = Semaphore.makeUnsafe(1)): Effect.fn.Return<Result, never, "kernel/Files" | "kernel/Process"> {
  const fs = yield* Files;
  const plain = (c.base ?? []).length === 0 && (c.edits ?? []).length === 0;
  const run = plain
    ? Effect.gen(function* () {
      const head = yield* git(root, ["rev-parse", "HEAD"]);
      return yield* observe(root, entry, c, { base: head, head }, shared);
    })
    : Effect.gen(function* () {
      const common = yield* git(root, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
      const dir = join(common, "daedalus", c.id);
      yield* shared.withPermit(Effect.gen(function* () {
        if (yield* fs.exists(dir)) {
          yield* unlinkWorktreeNodeModules(dir);
          yield* git(root, ["worktree", "remove", "--force", dir]);
        }
        // --force takes the place of an entry of its own whose folder is gone. Clearing the whole list here would remove
        // what a runner outside these turns is halfway through adding: a case can start the runner again inside itself.
        yield* git(root, ["worktree", "add", "--quiet", "--force", "--detach", dir, "HEAD"]);
      }));
      return yield* Effect.gen(function* () {
        const base = yield* commitAll(dir, c.base ?? [], `canary ${c.id}: base`);
        const head = yield* commitAll(dir, c.edits ?? [], `canary ${c.id}: change`);
        const nmSource = yield* resolveNodeModulesSource(root);
        if (nmSource !== null) yield* linkWorktreeNodeModules(dir, nmSource);
        return yield* observe(dir, entry, c, { base, head }, shared);
      }).pipe(
        Effect.ensuring(
          unlinkWorktreeNodeModules(dir).pipe(
            Effect.andThen(shared.withPermit(Effect.ignore(git(root, ["worktree", "remove", "--force", dir])))),
          ),
        ),
      );
    });
  const observed = yield* run.pipe(Effect.flatMap(withMemory), Effect.catch((e: CannotRun) => Effect.succeed<Observed>({ verdict: "cannot-run", text: e.message })));
  return { case: c, observed, outcome: judge(c, observed) };
});

/** The cases the canary and the health run check: all but those kept for the run over every model. Pure. */
export const forTheCanary = (cases: readonly Case[]): readonly Case[] => cases.filter((c) => c.kept_for === undefined);

/** How many cases run at once: a hosted runner has four cores, and TLC runs on one worker. */
const AT_ONCE = 4;

/** Runs every case of the corpus against the checkout at `root`, a few at once, and returns the results in the corpus's order. */
export const runCorpus = Effect.fn("daedalus.runCorpus")(function* (root: string, corpus: Corpus): Effect.fn.Return<readonly Result[], never, "kernel/Files" | "kernel/Process"> {
  const shared = yield* Semaphore.make(1);
  return yield* Effect.forEach(corpus.cases, (c): Effect.Effect<Result, never, "kernel/Files" | "kernel/Process"> => {
    const entry = corpus.entries.find((e) => e.id === c.check);
    return entry === undefined
      ? Effect.succeed({ case: c, observed: { verdict: "cannot-run", text: `no check entry ${c.check}` }, outcome: "cannot-run" })
      : runCase(root, entry, c, shared);
  }, { concurrency: AT_ONCE });
});
