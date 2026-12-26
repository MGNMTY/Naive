// The read trace (step reads, EE-504): a preload that records which files of the repository a process reads and which
// folders it lists, so the quick check can select a step by what it really reads and not only by the paths its script
// names. `node test.ts --trace-reads <file>` starts every step with it:
//
//   NODE_OPTIONS="--import <this file>" DAEDALUS_TRACE_FILE=<file> DAEDALUS_TRACE_STEP=<step name> DAEDALUS_TRACE_ROOT=<repo>
//
// A child process inherits the three variables, so what a step's own processes read counts as the step's. At exit the
// process appends one JSON line {step, files, dirs} to the file. Paths under node_modules/, dist/ and .git/ are left out.
//
// This file patches node:fs itself, which is what lets it see every read; it is instrumentation at the edge of a
// process, the one place outside Effect by necessity, and it sits outside the Effect foundation check's scope.
//
// What it does not see: a read by a process that is not Node (git, lake, java), and a read through a binding that
// skips node:fs (Node's own module loader). The steps that run those name their folders in their arguments. With
// DAEDALUS_TRACE_MODULES=1 it also records every module of the repository the process loads, which the recorded runs of
// requirements need (packages/daedalus/scripts/runs.ts): a pass counts only while the code it loaded is unchanged. The step
// reads map leaves it off, so what the quick check selects does not change.
import fs from "node:fs";
import { registerHooks, syncBuiltinESMExports } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env["DAEDALUS_TRACE_ROOT"]?.replace(/\/+$/, "");
const out = process.env["DAEDALUS_TRACE_FILE"];
const step = process.env["DAEDALUS_TRACE_STEP"];

if (root && out && step) {
  const files = new Set<string>();
  const dirs = new Set<string>();
  const skipped = /^(node_modules|dist|\.git)(\/|$)/;
  const inRepo = (p: unknown): string | undefined => {
    const path = typeof p === "string" ? p : p instanceof URL && p.protocol === "file:" ? fileURLToPath(p) : undefined;
    if (path === undefined) return undefined;
    const full = resolve(path);
    if (full !== root && !full.startsWith(`${root}/`)) return undefined;
    const rel = full === root ? "" : full.slice(root.length + 1);
    return skipped.test(rel) ? undefined : rel;
  };
  type Patchable = Record<string, unknown>;
  const wrap = (target: Patchable, name: string, into: Set<string>) => {
    const original = target[name];
    if (typeof original !== "function") return;
    target[name] = function (this: unknown, path: unknown, ...rest: unknown[]) {
      const rel = inRepo(path);
      if (rel !== undefined) into.add(rel);
      return Reflect.apply(original, this, [path, ...rest]);
    };
  };
  const reads = ["readFile", "readFileSync", "existsSync", "stat", "statSync", "lstat", "lstatSync", "open", "openSync", "access", "accessSync", "createReadStream"];
  const lists = ["readdir", "readdirSync", "opendir", "opendirSync"];
  const sync = fs as unknown as Patchable;
  const promises = fs.promises as unknown as Patchable;
  for (const name of reads) { wrap(sync, name, files); wrap(promises, name, files); }
  for (const name of lists) { wrap(sync, name, dirs); wrap(promises, name, dirs); }
  syncBuiltinESMExports();
  if (process.env["DAEDALUS_TRACE_MODULES"] === "1") {
    registerHooks({
      load(url, context, nextLoad) {
        const rel = url.startsWith("file:") ? inRepo(fileURLToPath(url)) : undefined;
        if (rel !== undefined) files.add(rel);
        return nextLoad(url, context);
      },
    });
  }
  const write = Reflect.get(fs, "appendFileSync") as (path: string, data: string) => void;
  process.on("exit", () => {
    write(out, `${JSON.stringify({ step, files: [...files].sort(), dirs: [...dirs].sort() })}\n`);
  });
}
