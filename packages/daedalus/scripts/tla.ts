// TLC, pinned (D11 gate 4): runs one config of one TLA+ model, in the `models/` folder of the view it checks, and
// says whether it holds.
//
//   node packages/daedalus/scripts/tla.ts <model folder> <cfg>      prints `holds` or `breaks`, exits 0 either way, 2 when TLC cannot run
//
// The jar is tla2tools.jar at TLA2TOOLS_PIN, checked against its sha256 before every run. It comes from the TLA2TOOLS
// environment variable when that names a file, or else from the cache (`$XDG_CACHE_HOME/naive`, or `~/.cache/naive`),
// where the first run downloads it with curl. Java comes from JAVA, or `java` on the path. A jar with another checksum,
// a missing java or curl, or a model TLC cannot parse is a CannotRun: it never counts as holding or as breaking.

import { homedir } from "node:os";
import { basename, join } from "node:path";
import { createHash } from "node:crypto";
import { Effect } from "effect";
import { CannotRun, type IoError, type NotFound } from "../../kernel/src/ports/errors.ts";
import { Files, NodeFs } from "../../kernel/src/ports/fs.ts";
import { NodeProcessLive, runProcess } from "../../kernel/src/ports/process.ts";
import { runMain } from "../../kernel/src/ports/run.ts";

/** The pinned TLC: the same jar the pstack statechart skill pins. */
export const TLA2TOOLS_PIN = {
  version: "1.7.4",
  url: "https://github.com/tlaplus/tlaplus/releases/download/v1.7.4/tla2tools.jar",
  sha256: "936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88",
} as const;

/** What TLC's exit status means: 0 holds, 10 to 14 a violation (assumption, deadlock, safety, liveness, assert). Pure. */
export function verdict(status: number | null): "holds" | "breaks" | null {
  if (status === 0) return "holds";
  return status !== null && status >= 10 && status <= 14 ? "breaks" : null;
}

/**
 * The module a config checks, pure: the only .tla in the folder, or else the longest .tla name the config's name starts
 * with (`BuildSpecNoFreeze.cfg` checks `BuildSpec.tla`). TLC's own trace files are not modules. Undefined when unclear.
 */
export function moduleFor(files: readonly string[], cfg: string): string | undefined {
  const modules = files.filter((f) => f.endsWith(".tla") && !f.includes("_TTrace_"));
  if (modules.length === 1) return modules[0];
  return modules.filter((m) => basename(cfg).startsWith(m.slice(0, -".tla".length))).sort((a, b) => b.length - a.length)[0];
}

const cannot = (message: string) => (e: IoError | NotFound) => new CannotRun({ message: `${message}: ${e.message}`, cause: e });
const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

/**
 * Java's arguments for one run of TLC, pure. TLC unpacks its standard modules (Naturals.tla) into Java's temporary folder
 * under fixed names, so that folder is the run's own: two runs that share one can read a file the other is still writing.
 */
export function tlcArgs(jar: string, meta: string, cfg: string, module: string): string[] {
  return ["-XX:+UseParallelGC", `-Djava.io.tmpdir=${meta}`, "-cp", jar, "tlc2.TLC", "-workers", "1", "-metadir", meta, "-config", cfg, module];
}

/** Where one run writes the jar while it downloads: a file of its own beside the jar, so the rename stays on one disk. Pure. */
export function partFor(jar: string, pid: number): string {
  return `${jar}.${pid}.part`;
}

/**
 * The pinned jar's path, downloaded to the cache on first use. Its checksum is checked every time. It brings its own
 * services, because a released kit's canary calls it (packages/daedalus/src/testing/runner.ts) and that kit may know
 * them by other keys.
 */
export const tlaJar = Effect.fn("tla.jar")(function* () {
  const fs = yield* Files;
  const given = process.env["TLA2TOOLS"];
  const cache = join(process.env["XDG_CACHE_HOME"] ?? join(homedir(), ".cache"), "naive");
  const jar = given ?? join(cache, `tla2tools-${TLA2TOOLS_PIN.version}.jar`);
  if (given === undefined && !(yield* fs.exists(jar))) {
    yield* fs.makeDirectory(cache).pipe(Effect.mapError(cannot("cannot make the TLC cache")));
    const part = partFor(jar, process.pid);
    const r = yield* runProcess({ feature: "tla", command: "curl", args: ["-fsSL", "--retry", "3", "-o", part, TLA2TOOLS_PIN.url] });
    if (r.status !== 0) return yield* new CannotRun({ message: `tla: cannot download ${TLA2TOOLS_PIN.url}: ${r.stderr.trim()}` });
    yield* fs.rename(part, jar).pipe(Effect.mapError(cannot("cannot keep the downloaded jar")));
  }
  const sum = sha256(yield* fs.readBytes(jar).pipe(Effect.mapError(cannot(`tla: cannot read ${jar}`))));
  if (sum !== TLA2TOOLS_PIN.sha256) {
    if (given === undefined) yield* Effect.ignore(fs.remove(jar));
    return yield* new CannotRun({ message: `tla: ${jar} has sha256 ${sum}, not the pinned tla2tools ${TLA2TOOLS_PIN.version} (${TLA2TOOLS_PIN.sha256})` });
  }
  return jar;
}, Effect.provide([NodeFs, NodeProcessLive]));

/** Runs TLC on one config of the model in `folder` (an absolute path) and says whether it holds. */
export const tlc = Effect.fn("tla.tlc")(function* (folder: string, cfg: string) {
  const fs = yield* Files;
  const module = moduleFor(yield* fs.list(folder).pipe(Effect.mapError(cannot(`tla: cannot list ${folder}`))), cfg);
  if (module === undefined) return yield* new CannotRun({ message: `tla: no one .tla module in ${folder} for ${cfg}` });
  const jar = yield* tlaJar();
  const meta = yield* fs.makeTempDirectory("naive-tlc-").pipe(Effect.mapError(cannot("tla: cannot make a TLC folder")));
  const r = yield* runProcess({
    feature: "tla", command: process.env["JAVA"] ?? "java", cwd: folder,
    args: tlcArgs(jar, meta, cfg, module),
  }).pipe(Effect.ensuring(Effect.ignore(fs.remove(meta))));
  const v = verdict(r.status);
  if (v === null) return yield* new CannotRun({ message: `tla: TLC exited ${r.status} on ${folder}/${cfg}: ${r.stdout.trim().split("\n").slice(-5).join(" | ")}` });
  return v === "holds";
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const [folder, cfg] = process.argv.slice(2);
  if (folder === undefined || cfg === undefined) {
    console.error("usage: node packages/daedalus/scripts/tla.ts <model folder> <cfg>");
    process.exitCode = 2;
  } else {
    await runMain(tlc(join(process.cwd(), folder), cfg).pipe(Effect.map((holds) => console.log(holds ? "holds" : "breaks"))));
  }
}
